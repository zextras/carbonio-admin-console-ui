import {randomBytes} from 'crypto';
import {expect, request, type APIRequestContext} from '@playwright/test';
import projectsData from '../TestData/PlaywrightProjectsData.json';
import type {Account, Server} from './fixtures';
import {specialUsers} from './specialUsers';
import {BackupServiceStartTimeout} from './timeouts';

type SoapAttr = {n: string; _content?: string};
type SoapFault = {Reason?: {Text?: string}; Detail?: {Error?: {Code?: string}}};
type SoapEnvelope = {Body?: Record<string, unknown> & {Fault?: SoapFault}};

type AuthSession = {
  login: string;
  token: string;
};

type DesiredAccount = {
  email: string;
  password: string;
  displayName: string;
  isAdmin: boolean;
};

type ExistingAccount = {
  id: string;
  displayName: string;
};

type ZextrasPayload = {
  ok?: boolean;
  response?: {services?: {module?: {running?: boolean}}};
  error?: {code?: string; message?: string};
};

const CREATE_CONCURRENCY = 8;

const QUARANTINE_ACCOUNT_ATTRS: Array<SoapAttr> = [
  {n: 'givenName', _content: 'virus-quarantine'},
  {n: 'initials', _content: ''},
  {n: 'sn', _content: ''},
  {n: 'amavisBypassSpamChecks', _content: 'TRUE'},
  {n: 'zimbraAttachmentsIndexingEnabled', _content: 'FALSE'},
  {n: 'zimbraIsSystemResource', _content: 'TRUE'},
  {n: 'zimbraHideInGal', _content: 'TRUE'},
  {n: 'zimbraMailMessageLifetime', _content: '7d'},
  {n: 'zimbraMailQuota', _content: '0'},
  {n: 'description', _content: 'System account for Anti-virus quarantine.'},
];

function attrValues(attrs: Array<SoapAttr> | undefined, name: string): Array<string> {
  return (attrs ?? []).filter((a) => a.n === name && a._content !== undefined).map((a) => String(a._content));
}

function faultCode(envelope: SoapEnvelope): string | undefined {
  return envelope.Body?.Fault?.Detail?.Error?.Code;
}

function faultMessage(envelope: SoapEnvelope): string {
  const code = faultCode(envelope);
  const reason = envelope.Body?.Fault?.Reason?.Text;
  return [code, reason].filter(Boolean).join(': ') || 'Unknown SOAP fault';
}

async function soapPost(
  ctx: APIRequestContext,
  requestName: string,
  body: Record<string, unknown>,
  auth?: AuthSession,
): Promise<{ok: boolean; status: number; data: SoapEnvelope}> {
  const context: Record<string, unknown> = {_jsns: 'urn:zimbra'};
  if (auth) {
    context.account = {by: 'name', _content: auth.login};
    context.authToken = [{_content: auth.token}];
  }
  const response = await ctx.post(`/service/admin/soap/${requestName}`, {
    data: {Body: body, Header: {context}},
  });
  const text = await response.text();
  let data: SoapEnvelope = {};
  try {
    data = JSON.parse(text) as SoapEnvelope;
  } catch {
    throw new Error(`${requestName} returned non-JSON (${response.status()}): ${text.slice(0, 200)}`);
  }
  return {ok: response.ok() && !data.Body?.Fault, status: response.status(), data};
}

async function soapPostOrThrow(
  ctx: APIRequestContext,
  requestName: string,
  body: Record<string, unknown>,
  auth?: AuthSession,
): Promise<SoapEnvelope> {
  const result = await soapPost(ctx, requestName, body, auth);
  if (!result.ok) {
    throw new Error(`${requestName} failed (${result.status}): ${faultMessage(result.data)}`);
  }
  return result.data;
}

async function tryAdminAuth(
  ctx: APIRequestContext,
  login: string,
  password: string,
): Promise<{session?: AuthSession; error?: string}> {
  const result = await soapPost(ctx, 'AuthRequest', {
    AuthRequest: {
      _jsns: 'urn:zimbraAdmin',
      csrfTokenSecured: '1',
      persistAuthTokenCookie: '1',
      account: {by: 'name', _content: login},
      password: {_content: password},
    },
  });
  if (!result.ok) {
    return {error: `${login} (${result.status} ${faultMessage(result.data)})`};
  }
  const authResponse = result.data.Body?.AuthResponse as {authToken?: Array<{_content?: string}>} | undefined;
  const token = authResponse?.authToken?.[0]?._content;
  if (!token) {
    return {error: `${login} (missing authToken)`};
  }
  return {session: {login, token}};
}

async function authenticateForSetup(
  ctx: APIRequestContext,
  admin: Account,
  isLocalhost: boolean,
): Promise<AuthSession> {
  const primary = await tryAdminAuth(ctx, admin.login, admin.password);
  if (primary.session) {
    return primary.session;
  }
  const fallbackLogin =
    process.env.BOOTSTRAP_ADMIN ??
    (isLocalhost ? `${projectsData.adminUsers.zextras.login}@carbonio.localhost` : undefined);
  if (fallbackLogin && fallbackLogin !== admin.login) {
    const fallback = await tryAdminAuth(ctx, fallbackLogin, admin.password);
    if (fallback.session) {
      return fallback.session;
    }
    throw new Error(`Admin auth failed for ${primary.error} and fallback ${fallback.error}`);
  }
  throw new Error(`Admin auth failed for ${primary.error}`);
}

async function listDomainAccounts(
  ctx: APIRequestContext,
  auth: AuthSession,
  domain: string,
): Promise<Map<string, ExistingAccount>> {
  const accounts = new Map<string, ExistingAccount>();
  let offset = 0;
  let more = true;
  while (more) {
    const result = await soapPost(
      ctx,
      'SearchDirectoryRequest',
      {
        SearchDirectoryRequest: {
          _jsns: 'urn:zimbraAdmin',
          domain,
          types: 'accounts',
          attrs: 'displayName',
          limit: 500,
          offset,
          applyCos: 'false',
          applyConfig: 'false',
        },
      },
      auth,
    );
    if (!result.ok) {
      if (faultCode(result.data) === 'account.NO_SUCH_DOMAIN') {
        return accounts;
      }
      throw new Error(`SearchDirectoryRequest failed (${result.status}): ${faultMessage(result.data)}`);
    }
    const resp = result.data.Body?.SearchDirectoryResponse as
      | {account?: Array<{id: string; name: string; a?: Array<SoapAttr>}>; more?: boolean}
      | undefined;
    const page = resp?.account ?? [];
    for (const acc of page) {
      accounts.set(acc.name.toLowerCase(), {
        id: acc.id,
        displayName: attrValues(acc.a, 'displayName')[0] ?? '',
      });
    }
    more = Boolean(resp?.more) && page.length > 0;
    offset += page.length;
  }
  return accounts;
}

function buildDesiredAccounts(domain: string, admin: Account): Array<DesiredAccount> {
  const specialLogins = Object.values(specialUsers)
    .filter((value) => value.includes('@'))
    .map((value) => value.split('@')[0]);
  const userLogins = Array.from(new Set([...projectsData.users.logins, ...specialLogins])).sort();
  return [
    {
      email: admin.login,
      password: admin.password,
      displayName: 'Carbonio Admin',
      isAdmin: true,
    },
    ...userLogins.map((login) => ({
      email: `${login}@${domain}`,
      password: projectsData.users.password,
      displayName: `Test ${login.replace(/^test/, '')}`,
      isAdmin: false,
    })),
  ];
}

async function runWithConcurrency<T>(items: Array<T>, concurrency: number, fn: (item: T) => Promise<void>) {
  let nextIndex = 0;
  async function worker() {
    while (nextIndex < items.length) {
      const item = items[nextIndex++];
      await fn(item);
    }
  }
  await Promise.all(Array.from({length: Math.min(concurrency, items.length)}, () => worker()));
}

async function ensureDomain(
  ctx: APIRequestContext,
  auth: AuthSession,
  domain: string,
  domainResult: {ok: boolean; status: number; data: SoapEnvelope},
  isLocalhost: boolean,
): Promise<boolean> {
  if (!domainResult.ok) {
    if (faultCode(domainResult.data) !== 'account.NO_SUCH_DOMAIN') {
      throw new Error(`GetDomainRequest failed (${domainResult.status}): ${faultMessage(domainResult.data)}`);
    }
    await soapPostOrThrow(
      ctx,
      'CreateDomainRequest',
      {
        CreateDomainRequest: {
          _jsns: 'urn:zimbraAdmin',
          name: domain,
          ...(isLocalhost ? {a: [{n: 'zimbraVirtualHostname', _content: 'localhost'}]} : {}),
        },
      },
      auth,
    );
    return isLocalhost;
  }

  if (!isLocalhost) {
    return false;
  }
  const resp = domainResult.data.Body?.GetDomainResponse as
    | {domain?: Array<{id: string; a?: Array<SoapAttr>}>}
    | undefined;
  const domainEntry = resp?.domain?.[0];
  if (!domainEntry) {
    return false;
  }
  const virtualHosts = attrValues(domainEntry.a, 'zimbraVirtualHostname');
  if (virtualHosts.includes('localhost')) {
    return false;
  }
  await soapPostOrThrow(
    ctx,
    'ModifyDomainRequest',
    {
      ModifyDomainRequest: {
        _jsns: 'urn:zimbraAdmin',
        id: domainEntry.id,
        a: [{n: '+zimbraVirtualHostname', _content: 'localhost'}],
      },
    },
    auth,
  );
  return true;
}

async function ensureNotificationRecipient(
  ctx: APIRequestContext,
  auth: AuthSession,
  domain: string,
  configResult: {ok: boolean; status: number; data: SoapEnvelope},
) {
  if (!configResult.ok) {
    throw new Error(`GetConfigRequest failed (${configResult.status}): ${faultMessage(configResult.data)}`);
  }
  const recipient = `postmaster@${domain}`;
  const resp = configResult.data.Body?.GetConfigResponse as {a?: Array<SoapAttr>} | undefined;
  const recipients = attrValues(resp?.a, 'carbonioNotificationRecipients');
  if (recipients.includes(recipient)) {
    return;
  }
  await soapPostOrThrow(
    ctx,
    'ModifyConfigRequest',
    {
      ModifyConfigRequest: {
        _jsns: 'urn:zimbraAdmin',
        a: [{n: '+carbonioNotificationRecipients', _content: recipient}],
      },
    },
    auth,
  );
}

function parseZextrasResponse(data: SoapEnvelope): ZextrasPayload {
  const raw = (data.Body?.response as {content?: string} | undefined)?.content;
  if (!raw) {
    return {};
  }
  return JSON.parse(raw) as ZextrasPayload;
}

function isBackupModuleRunning(result: {ok: boolean; status: number; data: SoapEnvelope}): boolean {
  if (!result.ok) {
    throw new Error(`ZxBackup getServices failed (${result.status}): ${faultMessage(result.data)}`);
  }
  const payload = parseZextrasResponse(result.data);
  if (!payload.ok) {
    const detail = [payload.error?.code, payload.error?.message].filter(Boolean).join(': ') || 'unknown error';
    throw new Error(`ZxBackup getServices returned error: ${detail}`);
  }
  return Boolean(payload.response?.services?.module?.running);
}

async function ensureQuarantineAccount(
  ctx: APIRequestContext,
  auth: AuthSession,
  fallbackDomain: string,
  quarantineConfigResult: {ok: boolean; status: number; data: SoapEnvelope},
) {
  if (!quarantineConfigResult.ok) {
    throw new Error(
      `GetConfigRequest (zimbraAmavisQuarantineAccount) failed (${quarantineConfigResult.status}): ${faultMessage(quarantineConfigResult.data)}`,
    );
  }
  const resp = quarantineConfigResult.data.Body?.GetConfigResponse as {a?: Array<SoapAttr>} | undefined;
  const existing = attrValues(resp?.a, 'zimbraAmavisQuarantineAccount')[0];
  if (existing) {
    return;
  }

  const defaultDomainData = await soapPostOrThrow(
    ctx,
    'GetConfigRequest',
    {GetConfigRequest: {_jsns: 'urn:zimbraAdmin', a: {n: 'zimbraDefaultDomainName'}}},
    auth,
  );
  const defaultDomainResp = defaultDomainData.Body?.GetConfigResponse as {a?: Array<SoapAttr>} | undefined;
  const defaultDomain = attrValues(defaultDomainResp?.a, 'zimbraDefaultDomainName')[0] || fallbackDomain;

  const accountName = `virus-quarantine.${randomBytes(5).toString('hex')}@${defaultDomain}`;
  await soapPostOrThrow(
    ctx,
    'CreateAccountRequest',
    {
      CreateAccountRequest: {
        _jsns: 'urn:zimbraAdmin',
        name: accountName,
        a: QUARANTINE_ACCOUNT_ATTRS,
      },
    },
    auth,
  );
  await soapPostOrThrow(
    ctx,
    'ModifyConfigRequest',
    {
      ModifyConfigRequest: {
        _jsns: 'urn:zimbraAdmin',
        a: [{n: 'zimbraAmavisQuarantineAccount', _content: accountName}],
      },
    },
    auth,
  );
}

async function ensureBackupServiceRunning(
  ctx: APIRequestContext,
  auth: AuthSession,
  backupResult: {ok: boolean; status: number; data: SoapEnvelope},
) {
  if (isBackupModuleRunning(backupResult)) {
    return;
  }

  const serversData = await soapPostOrThrow(
    ctx,
    'GetAllServersRequest',
    {GetAllServersRequest: {_jsns: 'urn:zimbraAdmin', service: 'mailbox'}},
    auth,
  );
  const serversResp = serversData.Body?.GetAllServersResponse as {server?: Array<{name: string}>} | undefined;
  const serverName = serversResp?.server?.[0]?.name;
  if (!serverName) {
    throw new Error('GetAllServersRequest returned no mailbox server to start ZxBackup on');
  }

  const startData = await soapPostOrThrow(
    ctx,
    'zextras',
    {
      zextras: {
        _jsns: 'urn:zimbraAdmin',
        module: 'ZxBackup',
        action: 'doStartService',
        service_name: 'module',
        targetServers: serverName,
      },
    },
    auth,
  );
  const startPayload = parseZextrasResponse(startData);
  if (!startPayload.ok) {
    const detail = [startPayload.error?.code, startPayload.error?.message].filter(Boolean).join(': ') || 'unknown error';
    throw new Error(`ZxBackup doStartService failed: ${detail}`);
  }

  await expect
    .poll(
      async () => {
        const pollResult = await soapPost(
          ctx,
          'zextras',
          {zextras: {_jsns: 'urn:zimbraAdmin', module: 'ZxBackup', action: 'getServices'}},
          auth,
        );
        return isBackupModuleRunning(pollResult);
      },
      {timeout: BackupServiceStartTimeout, message: 'Waiting for ZxBackup module service to start'},
    )
    .toBe(true);
}

// Only the domains the tests create (`<uniquePrefix>test-domain.com`) are deleted. Any other domain may belong to
// the server: deleting the default domain (carbonio.localhost on k3d) clears zimbraDefaultDomainName, and the
// mailbox health check then fails until Kubernetes restarts the mailbox in a loop.
const TEST_DOMAIN = /^\w+test-domain\.com$/;
const SEARCH_LIMIT = 100;

type DirectoryEntry = {id: string; name: string};

async function searchDirectory(
  ctx: APIRequestContext,
  auth: AuthSession,
  search: Record<string, unknown>,
  resultKey: 'domain' | 'account' | 'dl' | 'cos',
): Promise<Array<DirectoryEntry>> {
  const data = await soapPostOrThrow(
    ctx,
    'SearchDirectoryRequest',
    {
      SearchDirectoryRequest: {
        _jsns: 'urn:zimbraAdmin',
        offset: 0,
        limit: SEARCH_LIMIT,
        applyCos: 'false',
        applyConfig: 'false',
        attrs: 'zimbraId',
        ...search,
      },
    },
    auth,
  );
  const response = data.Body?.SearchDirectoryResponse as Record<string, Array<DirectoryEntry> | undefined> | undefined;
  return response?.[resultKey] ?? [];
}

// Deletes the accounts, then the distribution lists (initialising a domain for delegated admins creates some, and a
// domain that has any cannot be deleted), then the domain. Searches again until none is left, past the page limit.
async function deleteTestDomain(ctx: APIRequestContext, auth: AuthSession, domain: DirectoryEntry) {
  const steps = [
    {types: 'accounts', resultKey: 'account', request: 'DeleteAccountRequest'},
    {types: 'distributionlists', resultKey: 'dl', request: 'DeleteDistributionListRequest'},
  ] as const;
  for (const {types, resultKey, request: requestName} of steps) {
    let entries = await searchDirectory(ctx, auth, {domain: domain.name, types}, resultKey);
    while (entries.length > 0) {
      for (const {id} of entries) {
        await soapPostOrThrow(ctx, requestName, {[requestName]: {_jsns: 'urn:zimbraAdmin', id}}, auth);
      }
      entries = await searchDirectory(ctx, auth, {domain: domain.name, types}, resultKey);
    }
  }
  await soapPostOrThrow(
    ctx,
    'DeleteDomainRequest',
    {DeleteDomainRequest: {_jsns: 'urn:zimbraAdmin', id: domain.id, force: true}},
    auth,
  );
}

// Silent when there is nothing to report: leftovers mean that an earlier run was interrupted.
function reportLeftovers(count: number, kind: 'domains' | 'COSes') {
  if (count > 0) {
    console.warn(`setup: deleted ${count} leftover test ${kind}`);
  }
}

// Deletes the test domains that earlier runs left: a run stopped before its afterEach hooks (Ctrl-C, a crashed
// worker, a CI timeout) keeps the domain it created. The tests that create a domain delete it themselves.
async function deleteLeftoverTestDomains(ctx: APIRequestContext, auth: AuthSession, testDomain: string) {
  const configData = await soapPostOrThrow(
    ctx,
    'GetConfigRequest',
    {GetConfigRequest: {_jsns: 'urn:zimbraAdmin', a: {n: 'zimbraDefaultDomainName'}}},
    auth,
  );
  const configResponse = configData.Body?.GetConfigResponse as {a?: Array<SoapAttr>} | undefined;
  const [defaultDomain] = attrValues(configResponse?.a, 'zimbraDefaultDomainName');
  const domains = await searchDirectory(
    ctx,
    auth,
    {types: 'domains', query: '(zimbraDomainName=*test-domain.com)'},
    'domain',
  );
  const leftovers = domains.filter(
    ({name}) => TEST_DOMAIN.test(name) && name !== defaultDomain && name !== testDomain,
  );
  for (const domain of leftovers) {
    await deleteTestDomain(ctx, auth, domain);
  }
  reportLeftovers(leftovers.length, 'domains');
}

// The COSes the tests create: every name has "Autotest" (cosApi.createCos callers) or "autotest-cos-" (the create
// wizard). Any other COS belongs to the server, e.g. the ones a seeder creates, and is never deleted.
const TEST_COS = /autotest/i;

// Deletes the test COSes that earlier runs left (a run stopped before its afterEach hooks). Here and not in a hook
// of the COS specs: their tests run in parallel, and a hook would delete the COSes other workers are using.
async function deleteLeftoverTestCos(ctx: APIRequestContext, auth: AuthSession) {
  const coses = await searchDirectory(ctx, auth, {types: 'coses', query: '(cn=*autotest*)'}, 'cos');
  const leftovers = coses.filter(({name}) => TEST_COS.test(name));
  await Promise.all(
    leftovers.map(({id}) =>
      soapPostOrThrow(
        ctx,
        'DeleteCosRequest',
        {DeleteCosRequest: {_jsns: 'urn:zimbraAdmin', id: {_content: id}}},
        auth,
      ),
    ),
  );
  reportLeftovers(leftovers.length, 'COSes');
}

// Ensures the test domain, localhost virtual host, notification recipient, quarantine account,
// backup service and all test accounts exist on the target server via admin SOAP, then deletes the
// test domains and COSes earlier runs left. On an already-provisioned server this performs one auth call,
// five parallel read queries and the three reads that look for leftover domains and COSes.
export async function ensureTestEnvironment(server: Server, admin: Account) {
  const isLocalhost = new URL(server.baseUrl).hostname === 'localhost';
  const ctx = await request.newContext({baseURL: server.adminUrl, ignoreHTTPSErrors: true});
  try {
    const auth = await authenticateForSetup(ctx, admin, isLocalhost);

    const [domainResult, configResult, quarantineConfigResult, backupResult, existingAccounts] = await Promise.all([
      soapPost(
        ctx,
        'GetDomainRequest',
        {
          GetDomainRequest: {
            _jsns: 'urn:zimbraAdmin',
            domain: {by: 'name', _content: server.domain},
            attrs: 'zimbraId,zimbraVirtualHostname',
          },
        },
        auth,
      ),
      soapPost(
        ctx,
        'GetConfigRequest',
        {
          GetConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: {n: 'carbonioNotificationRecipients'},
          },
        },
        auth,
      ),
      soapPost(
        ctx,
        'GetConfigRequest',
        {
          GetConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: {n: 'zimbraAmavisQuarantineAccount'},
          },
        },
        auth,
      ),
      soapPost(
        ctx,
        'zextras',
        {
          zextras: {
            _jsns: 'urn:zimbraAdmin',
            module: 'ZxBackup',
            action: 'getServices',
          },
        },
        auth,
      ),
      listDomainAccounts(ctx, auth, server.domain),
    ]);

    const virtualHostUpdated = await ensureDomain(ctx, auth, server.domain, domainResult, isLocalhost);
    await Promise.all([
      ensureNotificationRecipient(ctx, auth, server.domain, configResult),
      ensureQuarantineAccount(ctx, auth, server.domain, quarantineConfigResult),
      ensureBackupServiceRunning(ctx, auth, backupResult),
    ]);

    if (virtualHostUpdated) {
      await soapPostOrThrow(
        ctx,
        'FlushCacheRequest',
        {
          FlushCacheRequest: {
            _jsns: 'urn:zimbraAdmin',
            cache: {type: 'domain', allServers: '1'},
          },
        },
        auth,
      );
    }

    const desired = buildDesiredAccounts(server.domain, admin);
    const missing = desired.filter((acct) => !existingAccounts.has(acct.email.toLowerCase()));
    const needsDisplayName = desired.filter((acct) => {
      const existing = existingAccounts.get(acct.email.toLowerCase());
      if (!existing) {
        return false;
      }
      return acct.isAdmin ? existing.displayName !== acct.displayName : !existing.displayName;
    });

    await runWithConcurrency(missing, CREATE_CONCURRENCY, async (acct) => {
      await soapPostOrThrow(
        ctx,
        'CreateAccountRequest',
        {
          CreateAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            name: acct.email,
            password: acct.password,
            a: [
              {n: 'displayName', _content: acct.displayName},
              ...(acct.isAdmin ? [{n: 'zimbraIsAdminAccount', _content: 'TRUE'}] : []),
            ],
          },
        },
        auth,
      );
    });

    await runWithConcurrency(needsDisplayName, CREATE_CONCURRENCY, async (acct) => {
      const existing = existingAccounts.get(acct.email.toLowerCase());
      if (!existing) {
        return;
      }
      await soapPostOrThrow(
        ctx,
        'ModifyAccountRequest',
        {
          ModifyAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: existing.id,
            a: [{n: 'displayName', _content: acct.displayName}],
          },
        },
        auth,
      );
    });

    await deleteLeftoverTestDomains(ctx, auth, server.domain);
    await deleteLeftoverTestCos(ctx, auth);
  } finally {
    await ctx.dispose();
  }
}
