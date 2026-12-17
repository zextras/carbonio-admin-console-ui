const path = require('path');

const baseUrl = (process.env.STAGING || process.env.BASE_URL || 'https://gb-dt-r8-srv2.demo.zextras.io/').replace(/\/?$/, '');
const adminPort = process.env.ADMIN_PORT || '6071';
const baseAdminUrl = process.env.BASE_ADMIN_URL || `${baseUrl.replace(/\/$/, '')}:${adminPort}`;

let adminLogin = process.env.ADMIN_LOGIN;
let adminPassword = process.env.ADMIN_PASSWORD;
if (!adminLogin || !adminPassword) {
  const config = require(path.join(__dirname, '..', 'TestData', 'PlaywrightProjectsData.json'));
  const domain = process.env.DOMAIN || config.domain?.QA || 'demo.zextras.io';
  adminLogin = (adminLogin || config.adminUsers?.zextras?.login || 'zextras') + (adminLogin && adminLogin.includes('@') ? '' : '@' + domain);
  adminPassword = adminPassword || config.adminUsers?.zextras?.password || '';
}

const soapUrl = baseAdminUrl + '/service/admin/soap/';

async function soapPost(requestName, body, authToken) {
  const header = {
    context: {
      _jsns: 'urn:zimbra',
      userAgent: { name: 'CarbonioWebClient', version: 'cleanup-domains' },
    },
  };
  // Only with a token: an `account` in the context of the AuthRequest itself makes the
  // server look for a token and answer 422 "no valid authtoken present".
  if (authToken) {
    header.context.account = { by: 'name', _content: adminLogin.includes('@') ? adminLogin : adminLogin + '@' + (process.env.DOMAIN || 'demo.zextras.io') };
    header.context.authToken = [{ _content: authToken }];
  }
  const res = await fetch(soapUrl + requestName, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ Body: body, Header: header }),
  });
  if (!res.ok) {
    const reason = await res.json().then((data) => data?.Body?.Fault?.Reason?.Text, () => undefined);
    throw new Error(`${requestName} failed: ${res.status}${reason ? ` ${reason}` : ''}`);
  }
  return res.json();
}

async function adminAuth() {
  const body = {
    AuthRequest: {
      _jsns: 'urn:zimbraAdmin',
      csrfTokenSecured: '1',
      persistAuthTokenCookie: '1',
      account: { by: 'name', _content: adminLogin },
      password: { _content: adminPassword },
    },
  };
  const data = await soapPost('AuthRequest', body);
  const token = data?.Body?.AuthResponse?.authToken?.[0]?._content;
  if (!token) throw new Error('Admin auth failed');
  return token;
}

// Only the domains the tests create (`<BaseTest.getUniquePrefix>test-domain.com`) are deleted.
// Any other domain may belong to the server: deleting the default domain (on k3d
// carbonio.localhost) clears zimbraDefaultDomainName, and the mailbox health check then
// fails until Kubernetes restarts the mailbox in a loop.
const TEST_DOMAIN = /^\w+test-domain\.com$/;

function isTestDomain(name, defaultDomain) {
  return TEST_DOMAIN.test(name) && name !== defaultDomain && name !== 'demo.zextras.io';
}

async function getDefaultDomain(authToken) {
  const body = { GetConfigRequest: { _jsns: 'urn:zimbraAdmin', a: { n: 'zimbraDefaultDomainName' } } };
  const data = await soapPost('GetConfigRequest', body, authToken);
  return data?.Body?.GetConfigResponse?.a?.[0]?._content;
}

async function getAdminNames(authToken, defaultDomain) {
  const body = {
    SearchDirectoryRequest: {
      _jsns: 'urn:zimbraAdmin',
      limit: 100,
      offset: 0,
      sortBy: 'zimbraDomainName',
      sortAscending: '1',
      applyCos: 'false',
      applyConfig: 'false',
      attrs: 'description,zimbraDomainName,zimbraDomainStatus,zimbraId,zimbraDomainType',
      types: 'domains',
      query: { _content: '' },
    },
  };
  const data = await soapPost('SearchDirectoryRequest', body, authToken);
  const domains = data?.Body?.SearchDirectoryResponse?.domain ?? [];
  return domains.filter((d) => isTestDomain(d.name, defaultDomain));
}

async function getAccountIDs(authToken, domainName) {
  const body = {
    SearchDirectoryRequest: {
      _jsns: 'urn:zimbraAdmin',
      offset: 0,
      limit: 100,
      applyCos: 'false',
      applyConfig: 'false',
      attrs: 'displayName,zimbraId,mail',
      types: 'accounts',
      domain: domainName,
      sortBy: 'name',
      sortAscending: 1,
    },
  };
  const data = await soapPost('SearchDirectoryRequest', body, authToken);
  const accounts = data?.Body?.SearchDirectoryResponse?.account ?? [];
  return Array.isArray(accounts) ? accounts.map((a) => a.id) : [];
}

async function deleteAccount(authToken, id) {
  const body = {
    DeleteAccountRequest: { _jsns: 'urn:zimbraAdmin', id },
  };
  await soapPost('DeleteAccountRequest', body, authToken);
}

// Initialising a domain for delegated admins creates distribution lists in it (__domain_admins,
// __users_admins, __delegated_admins, ...). A domain that still has any cannot be deleted
// ("domain not empty"), so every list of the test domain is deleted first.
async function deleteDistributionLists(authToken, domainName) {
  const body = {
    SearchDirectoryRequest: { _jsns: 'urn:zimbraAdmin', domain: domainName, types: 'distributionlists', limit: 100, offset: 0, attrs: 'zimbraId' },
  };
  const data = await soapPost('SearchDirectoryRequest', body, authToken);
  for (const list of data?.Body?.SearchDirectoryResponse?.dl ?? []) {
    await soapPost('DeleteDistributionListRequest', { DeleteDistributionListRequest: { _jsns: 'urn:zimbraAdmin', id: list.id } }, authToken);
  }
}

async function getAdminIDs(authToken, defaultDomain) {
  const body = {
    SearchDirectoryRequest: {
      _jsns: 'urn:zimbraAdmin',
      limit: 50,
      offset: 0,
      sortBy: 'zimbraDomainName',
      sortAscending: '1',
      applyCos: 'false',
      applyConfig: 'false',
      attrs: 'description,zimbraDomainName,zimbraDomainStatus,zimbraId,zimbraDomainType',
      types: 'domains',
      query: { _content: '' },
    },
  };
  const data = await soapPost('SearchDirectoryRequest', body, authToken);
  const domains = data?.Body?.SearchDirectoryResponse?.domain ?? [];
  return domains.filter((d) => isTestDomain(d.name, defaultDomain)).map((d) => d.id);
}

async function deleteDomain(authToken, id) {
  const body = {
    DeleteDomainRequest: { _jsns: 'urn:zimbraAdmin', id, force: true },
  };
  await soapPost('DeleteDomainRequest', body, authToken);
}

async function run() {
  // Without a login or a domain list nothing can be cleaned: fail, so that it is noticed.
  let authToken;
  let defaultDomain;
  let domainNames;
  try {
    authToken = await adminAuth();
    defaultDomain = await getDefaultDomain(authToken);
    domainNames = await getAdminNames(authToken, defaultDomain);
  } catch (e) {
    // fetch reports only "fetch failed"; the reason (ENOTFOUND, ECONNREFUSED,
    // SELF_SIGNED_CERT_IN_CHAIN...) is in its cause.
    const cause = e.cause ? ` (${e.cause.code ?? e.cause.message})` : '';
    console.error(`cleanup-domains: ${baseAdminUrl}: ${e.message}${cause}`);
    process.exit(1);
  }
  // A failure on one account or domain is only a warning: the others are still deleted.
  let deleted = 0;
  try {
    for (const domain of domainNames) {
      const name = domain.name;
      const accountIds = await getAccountIDs(authToken, name);
      for (const id of accountIds) {
        try {
          await deleteAccount(authToken, id);
        } catch (e) {
          console.warn('cleanup-domains: delete account', id, e.message);
        }
      }
      try {
        await deleteDistributionLists(authToken, name);
      } catch (e) {
        console.warn('cleanup-domains: delete distribution lists', name, e.message);
      }
    }
    const domainIds = await getAdminIDs(authToken, defaultDomain);
    for (const id of domainIds) {
      try {
        await deleteDomain(authToken, id);
        deleted += 1;
      } catch (e) {
        console.warn('cleanup-domains: delete domain', id, e.message);
      }
    }
  } catch (e) {
    console.warn('cleanup-domains:', e.message);
  }
  console.log(`cleanup-domains: deleted ${deleted} domains`);
  process.exit(0);
}

run();
