import {type APIResponse, type Page, expect} from '@playwright/test';
import projectsData from '../../../TestData/PlaywrightProjectsData.json';

export const SOAP_URL = '/service/admin/soap/';

// The total quotas live in the storages service, not in LDAP. The version header selects the API the console uses.
export const STORAGES_QUOTA_URL = '/services/storages/admin/quota';
export const STORAGES_HEADERS = {'X-API-Version': '2'};

export const SOAP_REQUESTS = {
  FlushCacheRequest: 'FlushCacheRequest',
  GetConfigRequest: 'GetConfigRequest',
  ModifyConfigRequest: 'ModifyConfigRequest',
  ModifyDomainRequest: 'ModifyDomainRequest',
  ModifyAccountRequest: 'ModifyAccountRequest',
  GetDomainRequest: 'GetDomainRequest',
  CreateDomainRequest: 'CreateDomainRequest',
  DeleteDomainRequest: 'DeleteDomainRequest',
  DeleteAccountRequest: 'DeleteAccountRequest',
  GetAccountRequest: 'GetAccountRequest',
  CreateAccountRequest: 'CreateAccountRequest',
  BatchRequest: 'BatchRequest',
  SearchDirectoryRequest: 'SearchDirectoryRequest',
  DeleteCosRequest: 'DeleteCosRequest',
  UpdateCosRequest: 'ModifyCosRequest',
  CreateCosRequest: 'CreateCosRequest',
  GetCosRequest: 'GetCosRequest',
  GetCalendarResourceRequest: 'GetCalendarResourceRequest',
  DeleteCalendarResourceRequest: 'DeleteCalendarResourceRequest',
  GetDistributionListRequest: 'GetDistributionListRequest',
  DeleteDistributionListRequest: 'DeleteDistributionListRequest',
  zextras: 'zextras',
} as const;

export function adminAccount(domain: string): string {
  return `${projectsData.adminUsers.zextras.login}@${domain}`;
}

export async function getResponseBody(response: APIResponse) {
  return JSON.parse((await response.body()).toString());
}

export function baseAdminApi(page: Page, domain: string) {
  const getAdminAccount = () => adminAccount(domain);

  async function getDomain(name: string): Promise<{id: string; a?: Array<{n: string; _content: string}>}> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetDomainRequest}`, {
      data: {
        Body: {
          GetDomainRequest: {_jsns: 'urn:zimbraAdmin', domain: {by: 'name', _content: name}},
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: getAdminAccount()}, authToken: [{}]},
        },
      },
    });

    const body = await getResponseBody(response);
    return body.Body.GetDomainResponse.domain[0];
  }

  async function getDomainId(name = domain): Promise<string> {
    return (await getDomain(name)).id;
  }

  async function getDomainAttribute(name: string, attributeName: string): Promise<string | undefined> {
    return (await getDomain(name)).a?.find((attribute) => attribute.n === attributeName)?._content;
  }

  async function getServerName(): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.zextras}`, {
      data: {
        Body: {
          zextras: {
            _jsns: 'urn:zimbraAdmin',
            module: 'ZxPowerstore',
            action: 'getAllVolumes',
            targetServers: 'all_servers',
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: getAdminAccount()}},
        },
      },
    });

    const body = await getResponseBody(response);
    return Object.keys(JSON.parse(body.Body.response.content).response)[0];
  }

  async function getConfigValue(name: string): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.GetConfigRequest}`, {
      data: {
        Body: {
          GetConfigRequest: {_jsns: 'urn:zimbraAdmin', a: {n: name}},
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: getAdminAccount()}, authToken: [{}]},
        },
      },
    });

    const body = await getResponseBody(response);
    return body.Body.GetConfigResponse.a?.[0]?._content ?? '';
  }

  // The domain quota lives in the storages service, not in LDAP; it answers 404 when no quota is set.
  async function getDomainQuotaLimit(name = domain): Promise<number | undefined> {
    const domainId = await getDomainId(name);
    const response = await page.request.get(`/services/storages/admin/quota/config/domains/${domainId}`);
    if (response.status() === 404) return undefined;
    if (!response.ok()) throw new Error(`Reading the quota of ${name} failed: HTTP ${response.status()}`);
    const body = (await response.json()) as {limit: number};
    return body.limit;
  }

  async function setDomainQuotaLimit(bytes: number, name = domain): Promise<void> {
    const domainId = await getDomainId(name);
    const response = await page.request.put(`/services/storages/admin/quota/config/domains/${domainId}`, {
      data: {limit: bytes},
    });
    expect(response.ok(), `Setting the quota of ${name} should succeed`).toBe(true);
  }

  // The first server running the MTA service: the servers the console's Mail Transfer Agent server list
  // offers (useMtaServers, GetAllServersRequest with service mta).
  async function getMtaServerName(): Promise<string> {
    const response = await page.request.post(`${SOAP_URL}GetAllServersRequest`, {
      data: {
        Body: {GetAllServersRequest: {_jsns: 'urn:zimbraAdmin', service: 'mta'}},
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: getAdminAccount()}, authToken: [{}]},
        },
      },
    });
    expect(response.ok(), 'GetAllServersRequest should succeed').toBe(true);
    const body = await getResponseBody(response);
    const servers: Array<{name: string}> = body.Body.GetAllServersResponse.server ?? [];
    expect(servers.length, 'The server should have an MTA server').toBeGreaterThan(0);
    return servers[0].name;
  }

  // Creates an empty domain. The test that creates it deletes it (deleteAdminApi.deleteTestDomain); name it
  // `<uniquePrefix>…test-domain.com`, so the setup deletes it too if a run stops first.
  async function createDomain(name: string): Promise<void> {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.CreateDomainRequest}`, {
      data: {
        Body: {CreateDomainRequest: {_jsns: 'urn:zimbraAdmin', name}},
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: getAdminAccount()}, authToken: [{}]},
        },
      },
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, `CreateDomainRequest for ${name} should not return a SOAP Fault`).toBeUndefined();
  }

  return {
    createDomain,
    getConfigValue,
    getDomainAttribute,
    getDomainId,
    getDomainQuotaLimit,
    getMtaServerName,
    getServerName,
    setDomainQuotaLimit,
  };
}
