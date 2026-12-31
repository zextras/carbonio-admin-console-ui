import {expect, type Page} from '@playwright/test';
import {
  SOAP_REQUESTS,
  SOAP_URL,
  STORAGES_HEADERS,
  STORAGES_QUOTA_URL,
  adminAccount,
  getResponseBody,
} from './BaseAdminAPI';

// Limits are in bytes. The source says where the limit comes from: the account itself or what it inherits.
type AccountTotalQuota = {type: 'limited' | 'unlimited'; value?: number; source: 'global' | 'domain' | 'cos' | 'account'};

const ACCOUNT_QUOTA = {
  Unlimited: [{n: 'zimbraMailQuota', _content: '0'}],
  Limited: [{n: 'zimbraMailQuota', _content: '1073741824'}],
};

function normalizeAccountAttrs(attrs: unknown): Array<{n: string; _content?: string; content?: string}> {
  if (!attrs) {
    return [];
  }
  return Array.isArray(attrs) ? attrs : [attrs as {n: string; _content?: string; content?: string}];
}

function getAttrValue(attr: {n: string; _content?: string; content?: string} | string): string {
  if (typeof attr === 'string') {
    return attr;
  }
  return String(attr._content ?? attr.content ?? '');
}

export function accountApi(page: Page, domain: string) {
  const admin = adminAccount(domain);

  function getSoapContext() {
    return {
      _jsns: 'urn:zimbra',
      account: {by: 'name', _content: admin},
      authToken: [{}],
    };
  }

  // Sends an admin SOAP request and fails on an HTTP error or a SOAP Fault; returns the response body.
  async function soapRequest(name: string, request: Record<string, unknown>) {
    const response = await page.request.post(`${SOAP_URL}${name}`, {
      data: {Body: {[name]: {_jsns: 'urn:zimbraAdmin', ...request}}, Header: {context: getSoapContext()}},
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, `${name} should not return a SOAP Fault`).toBeUndefined();
    expect(response.ok(), `${name} should succeed`).toBe(true);
    return body.Body;
  }

  // Removes the account from every admin group it is a direct member of. The delegated administration
  // rights that the account's Administration tab adds are memberships of these groups (admin console
  // apps/admin-ui-domains/src/views/edit-account/administration-section/admin-rights-section.tsx).
  // Groups the account belongs to only through another group ("via") go with that group.
  async function removeFromAdminGroups(account: string): Promise<void> {
    type Membership = {id: string; via?: string; a?: Array<{n: string; _content?: string}>};
    const body = await soapRequest('GetAccountMembershipRequest', {account: {by: 'name', _content: account}});
    const groups: Array<Membership> = body.GetAccountMembershipResponse.dl ?? [];
    const adminGroups = groups.filter(
      (group) => !group.via && group.a?.some((attr) => attr.n === 'zimbraIsAdminGroup' && attr._content === 'TRUE'),
    );
    for (const group of adminGroups) {
      await soapRequest('RemoveDistributionListMemberRequest', {id: group.id, dlm: [{_content: account}]});
    }
  }

  async function resetAccountQuota(id: string, accountQuota = ACCOUNT_QUOTA.Unlimited) {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyAccountRequest}`, {
      data: {
        Body: {
          ModifyAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: `${id}`,
            a: accountQuota,
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '32000', _content: '32000'},
            account: {by: 'name', _content: admin},
            userAgent: {
              name: 'CarbonioWebClient - Chrome 126.0.0.0 (Windows)',
              version: '24.7.0_ZEXTRAS_202406 carbonio 20240618-0941 FOSS',
            },
            authToken: [{}],
          },
        },
      },
    });
  }

  async function createAccount(name: string, password: string, displayName?: string): Promise<{id: string; name: string}> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.CreateAccountRequest}`, {
      data: {
        Body: {
          CreateAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            name: {_content: name},
            password: {_content: password},
            ...(displayName ? {a: [{n: 'displayName', _content: displayName}]} : {}),
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    expect(response.ok(), 'CreateAccountRequest не вернул успешный ответ').toBeTruthy();
    const body = await getResponseBody(response);
    const raw = body.Body?.CreateAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    expect(account?.id, 'В ответе нет id аккаунта').toBeTruthy();
    expect(account?.name, 'В ответе нет name аккаунта').toBeTruthy();
    return {id: account.id, name: account.name};
  }

  // Creates a global admin ('admin') or a delegated admin ('delegated') account; returns its id and name.
  async function createAdminAccount(
    name: string,
    password: string,
    kind: 'admin' | 'delegated',
  ): Promise<{id: string; name: string}> {
    const adminAttr = kind === 'admin' ? 'zimbraIsAdminAccount' : 'zimbraIsDelegatedAdminAccount';
    const body = await soapRequest('CreateAccountRequest', {
      name: {_content: name},
      password: {_content: password},
      a: [{n: adminAttr, _content: 'TRUE'}],
    });
    const raw = body.CreateAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    expect(account?.id, `CreateAccountResponse should hold the id of ${name}`).toBeTruthy();
    return {id: account.id, name: account.name};
  }

  async function accountExists(name: string): Promise<boolean> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetAccountRequest}`, {
      data: {
        Body: {GetAccountRequest: {_jsns: 'urn:zimbraAdmin', account: {by: 'name', _content: name}}},
        Header: {context: getSoapContext()},
      },
    });
    const body = await getResponseBody(response);
    if (body.Body?.Fault?.Detail?.Error?.Code === 'account.NO_SUCH_ACCOUNT') {
      return false;
    }
    expect(body.Body?.Fault, 'GetAccountRequest should not return a SOAP Fault').toBeUndefined();
    expect(response.ok(), 'GetAccountRequest should succeed').toBe(true);
    return true;
  }

  async function getAccountIdByGetAccount(accountNameOrEmail: string): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetAccountRequest}`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            account: {by: 'name', _content: accountNameOrEmail},
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    const body = await getResponseBody(response);
    const raw = body.Body?.GetAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    if (account?.id) {
      return account.id;
    }
    throw new Error(`Account "${accountNameOrEmail}" not found (GetAccountRequest).`);
  }

  async function getCalendarResourceId(email: string): Promise<string | undefined> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetCalendarResourceRequest}`, {
      data: {
        Body: {
          GetCalendarResourceRequest: {
            _jsns: 'urn:zimbraAdmin',
            calresource: {by: 'name', _content: email},
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    if (!response.ok()) {
      return undefined;
    }
    const body = await getResponseBody(response);
    return body.Body.GetCalendarResourceResponse.calresource[0].id;
  }

  // Creates a Location resource, active, as the Create Resource wizard does; returns its id.
  // type is a zimbraCalResType; the Create Resource wizard defaults to a Location.
  async function createCalendarResource(
    email: string,
    displayName: string,
    type: 'Location' | 'Equipment' = 'Location',
  ): Promise<string> {
    const body = await soapRequest('CreateCalendarResourceRequest', {
      name: email,
      a: [
        {n: 'displayName', _content: displayName},
        {n: 'zimbraCalResType', _content: type},
      ],
    });
    const id: string | undefined = body.CreateCalendarResourceResponse?.calresource?.[0]?.id;
    expect(id, `CreateCalendarResourceResponse should hold the id of ${email}`).toBeTruthy();
    return id ?? '';
  }

  async function getCalendarResourceStatus(email: string): Promise<string> {
    const body = await soapRequest('GetCalendarResourceRequest', {calresource: {by: 'name', _content: email}});
    const statusAttr = normalizeAccountAttrs(body.GetCalendarResourceResponse?.calresource?.[0]?.a).find(
      (attr) => attr.n === 'zimbraAccountStatus',
    );
    return statusAttr ? getAttrValue(statusAttr) : '';
  }

  // Sets a calendar resource's zimbraAccountStatus (active, closed, locked, maintenance…).
  async function setCalendarResourceStatus(email: string, status: string): Promise<void> {
    const id = await getCalendarResourceId(email);
    expect(id, `${email} should exist`).toBeTruthy();
    await soapRequest('ModifyCalendarResourceRequest', {
      id,
      a: [{n: 'zimbraAccountStatus', _content: status}],
    });
  }

  async function getDistributionListId(email: string): Promise<string | undefined> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetDistributionListRequest}`, {
      data: {
        Body: {
          GetDistributionListRequest: {
            _jsns: 'urn:zimbraAdmin',
            dl: {by: 'name', _content: email},
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    if (!response.ok()) {
      return undefined;
    }
    const body = await getResponseBody(response);
    return body.Body.GetDistributionListResponse.dl[0].id;
  }

  async function getAccountStatus(accountNameOrEmail: string): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetAccountRequest}`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            account: {by: 'name', _content: accountNameOrEmail},
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    const body = await getResponseBody(response);
    const raw = body.Body?.GetAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    const statusAttr = normalizeAccountAttrs(account?.a).find((x) => x.n === 'zimbraAccountStatus');
    if (statusAttr) {
      return getAttrValue(statusAttr);
    }
    throw new Error(`zimbraAccountStatus not found for "${accountNameOrEmail}".`);
  }

  async function getAccountDisplayName(accountNameOrEmail: string): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetAccountRequest}`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            account: {by: 'name', _content: accountNameOrEmail},
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    const body = await getResponseBody(response);
    const raw = body.Body?.GetAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    const displayNameAttr = normalizeAccountAttrs(account?.a).find((x) => x.n === 'displayName');
    return displayNameAttr ? getAttrValue(displayNameAttr) : '';
  }

  async function setAccountStatus(accountId: string, status: 'active' | 'closed'): Promise<void> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyAccountRequest}`, {
      data: {
        Body: {
          ModifyAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: accountId,
            a: [{n: 'zimbraAccountStatus', _content: status}],
          },
        },
        Header: {
          context: getSoapContext(),
        },
      },
    });
    expect(response.ok(), 'ModifyAccountRequest не вернул успешный ответ').toBeTruthy();
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, 'ModifyAccountRequest вернул SOAP Fault').toBeFalsy();
  }

  /**
  * Get account id by search (mail/cn/sn/...). Works with partial name, e.g. "test168".
  */
  async function getAccountId(account: string): Promise<string> {
    const accounts = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyAccountRequest}`, {
      data: {
        Body: {
          SearchDirectoryRequest: {
            _jsns: 'urn:zimbraAdmin',
            applyConfig: 'false',
            applyCos: 'false',
            attrs:
              'displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraIsSystemAccount,zimbraIsExternalVirtualAccount,zimbraCreateTimestamp,zimbraLastLogonTimestamp,zimbraMailQuota,zimbraNotes,mail',
            domain,
            limit: 10,
            offset: 0,
            query: `(|(mail=*${account}*)(cn=*${account}*)(sn=*${account}*)(gn=*${account}*)(displayName=*${account}*)(zimbraMailDeliveryAddress=*${account}*))`,
            sortAscending: 1,
            sortBy: 'name',
            types: 'accounts',
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            account: {_content: admin, by: 'name'},
            authToken: [{}],
            session: {_content: '32200', id: '32200', type: 'admin'},
            userAgent: {
              name: 'CarbonioWebClient - Chrome 126.0.0.0 (Windows)',
              version: '24.7.0_ZEXTRAS_202406 carbonio 20240618-0941 FOSS',
            },
          },
        },
      },
    });
    expect(accounts.ok()).toBeTruthy();
    const accountBody = JSON.parse(await accounts.text());
    const userId = accountBody.Body.SearchDirectoryResponse.account[0].id;
    if (userId != undefined) {
      return userId;
    }
    throw new Error(`Account ${account} was not found!`);
  }

  async function getAdminNames(): Promise<Array<{id: string; name: string}>> {
    const responseDomain = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.SearchDirectoryRequest}`, {
      data: {
        Body: {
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
            query: {_content: ''},
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '35516', _content: '35516'},
            account: {by: 'name', _content: admin},
            userAgent: {
              name: 'CarbonioWebClient - Chrome 140.0.0.0 (Windows)',
              version: '25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS',
            },
          },
        },
      },
    });
    const bodyDomain = await getResponseBody(responseDomain);
    const domains = bodyDomain.Body.SearchDirectoryResponse.domain;
    return domains.filter((item: {name: string}) => item.name !== domain);
  }

  async function getAccountIds(domainName: string): Promise<Array<string>> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.SearchDirectoryRequest}`, {
      data: {
        Body: {
          SearchDirectoryRequest: {
            _jsns: 'urn:zimbraAdmin',
            offset: 0,
            limit: 100,
            applyCos: 'false',
            applyConfig: 'false',
            attrs:
              'displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraIsSystemAccount,zimbraIsExternalVirtualAccount,zimbraCreateTimestamp,zimbraLastLogonTimestamp,zimbraMailQuota,zimbraNotes,mail',
            types: 'accounts',
            domain: domainName,
            sortBy: 'name',
            sortAscending: 1,
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {type: 'admin', id: '33992', _content: '33992'},
            account: {by: 'name', _content: admin},
            userAgent: {
              name: 'CarbonioWebClient - Chrome 140.0.0.0 (Windows)',
              version: '25.12.0_ZEXTRAS_202509 carbonio 202509 FOSS',
            },
          },
        },
      },
    });
    const body = await getResponseBody(response);
    if (body.Body.SearchDirectoryResponse.account && body.Body.SearchDirectoryResponse.account.length > 0) {
      return body.Body.SearchDirectoryResponse.account.map((item: {id: string}) => item.id);
    }
    return [];
  }

  async function restoreAccountConfiguration(account: string) {
    const id = await getAccountId(account);
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyAccountRequest}`, {
      data: {
        Body: {
          ModifyAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: `${id}`,
            a: [
              {n: 'carbonioWscGroupChatCreation', _content: 'TRUE'},
              {n: 'carbonioFeatureWscEnabled', _content: 'TRUE'},
              {n: 'zimbraPrefSaveToSent', _content: 'TRUE'},
              {n: 'carbonioWscPrivateChatCreation', _content: 'TRUE'},
              {n: 'carbonioWscVideoCallEnabled', _content: 'TRUE'},
              {n: 'carbonioWscShowUsersPresence', _content: 'TRUE'},
              {n: 'zimbraPrefLocale', _content: 'en'},
              {n: 'telephoneNumber', _content: ''},
              {n: 'mobile', _content: ''},
              {n: 'company', _content: ''},
              {n: 'title', _content: ''},
              {n: 'co', _content: ''},
              {n: 'l', _content: ''},
              {n: 'street', _content: ''},
              {n: 'zimbraPrefPasswordRecoveryAddress', _content: ''},
            ],
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            account: {by: 'name', _content: admin},
            userAgent: {name: 'CarbonioWebClient - Firefox 147.0 (Windows)', version: ''},
          },
        },
      },
    });
  }

  // account is a full address; it may be in any domain. An attribute that is not set reads as ''.
  async function getAccountAttribute(account: string, name: string): Promise<string> {
    const body = await soapRequest('GetAccountRequest', {account: {by: 'name', _content: account}});
    const attribute = normalizeAccountAttrs(body.GetAccountResponse?.account?.[0]?.a).find((attr) => attr.n === name);
    return attribute ? getAttrValue(attribute) : '';
  }

  // account is a full address; it may be in any domain.
  async function setAccountAttribute(account: string, name: string, value: string): Promise<void> {
    const id = await getAccountIdByGetAccount(account);
    await soapRequest('ModifyAccountRequest', {id, a: [{n: name, _content: value}]});
  }

  // account is a full address; it may be in any domain.
  async function disableAccountConfigurationToggle(account: string, toggleName: string) {
    await setAccountAttribute(account, toggleName, 'FALSE');
  }

  // account is a full address; it may be in any domain.
  async function getTotalQuota(account: string): Promise<AccountTotalQuota> {
    const id = await getAccountIdByGetAccount(account);
    const response = await page.request.get(`${STORAGES_QUOTA_URL}/accounts/${id}`, {headers: STORAGES_HEADERS});
    expect(response.ok(), `Reading the total quota of ${account} should succeed`).toBe(true);
    const body = (await response.json()) as {total: {computedLimit: AccountTotalQuota}};
    return body.total.computedLimit;
  }

  // account is a full address; it may be in any domain.
  async function setTotalQuota(account: string, bytes: number): Promise<void> {
    const id = await getAccountIdByGetAccount(account);
    const response = await page.request.put(`${STORAGES_QUOTA_URL}/config/accounts/${id}`, {
      headers: STORAGES_HEADERS,
      data: {limit: {type: 'limited', value: bytes}},
    });
    expect(response.ok(), `Setting the total quota of ${account} should succeed`).toBe(true);
  }

  // Leaves the account with the quota it inherits. account is a full address; it may be in any domain.
  async function deleteTotalQuota(account: string): Promise<void> {
    const id = await getAccountIdByGetAccount(account);
    await page.request.delete(`${STORAGES_QUOTA_URL}/config/accounts/${id}`, {headers: STORAGES_HEADERS});
  }

  return {
    getTotalQuota,
    setTotalQuota,
    deleteTotalQuota,
    resetAccountQuota,
    createAccount,
    createAdminAccount,
    accountExists,
    getAccountIdByGetAccount,
    getCalendarResourceId,
    createCalendarResource,
    getCalendarResourceStatus,
    setCalendarResourceStatus,
    getDistributionListId,
    getAccountStatus,
    getAccountDisplayName,
    setAccountStatus,
    getAccountId,
    getAdminNames,
    getAccountIds,
    restoreAccountConfiguration,
    getAccountAttribute,
    setAccountAttribute,
    disableAccountConfigurationToggle,
    removeFromAdminGroups,
    limitedQuota: ACCOUNT_QUOTA.Limited,
  };
}
