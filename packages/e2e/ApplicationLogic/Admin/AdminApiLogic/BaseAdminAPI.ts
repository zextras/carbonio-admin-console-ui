import type {APIResponse, Page} from '@playwright/test';
import projectsData from '../../../TestData/PlaywrightProjectsData.json';

export const SOAP_URL = '/service/admin/soap/';

export const SOAP_REQUESTS = {
  FlushCacheRequest: 'FlushCacheRequest',
  GetConfigRequest: 'GetConfigRequest',
  ModifyConfigRequest: 'ModifyConfigRequest',
  ModifyDomainRequest: 'ModifyDomainRequest',
  ModifyAccountRequest: 'ModifyAccountRequest',
  GetDomainRequest: 'GetDomainRequest',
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

  async function getDomainId(name = domain): Promise<string> {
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
    return body.Body.GetDomainResponse.domain[0].id;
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

  return {
    getConfigValue,
    getDomainId,
    getServerName,
  };
}
