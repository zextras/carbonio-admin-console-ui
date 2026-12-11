import {expect, Page} from '@playwright/test';
import {AdminApiLoginMethod, BaseAdminAPI} from './BaseAdminAPI';
import {AccountAPI} from './AccountAPI';
import { BaseTest } from '../../../TestsLogic/BaseTest';

export class DeleteAdminAPI extends BaseAdminAPI {
  accountAPI;

  constructor(page: Page) {
    super(page);
    this.accountAPI = new AccountAPI(page);
  };

  async DeleteDomain(id: string) {
    console.log('API: Attempting to delete domain with ID:', id);
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.DeleteDomainRequest}`, {
      data: {"Body": {"DeleteDomainRequest": {"_jsns": "urn:zimbraAdmin", "id": id, "force": true}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "35491", "_content": "35491"}, "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS"}}}},
    });
    console.log('API: Delete domain response status:', response.status());
    if (!response.ok()) {
      console.error('API: Delete domain failed with status:', response.status());
      const responseText = await response.text();
      console.error('API: Delete domain response body:', responseText);
    } else {
      console.log('API: Domain deleted successfully:', id);
    }
  };

  async DeleteAccount(accountIds: string[]) {
    for (const id of accountIds) {
      await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.DeleteAccountRequest}`, {
        timeout: 60000,
        data: {"Body": {"DeleteAccountRequest": {"_jsns": "urn:zimbraAdmin", "id": id}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "34004", "_content": "34004"}, "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 202509 FOSS"}}}},
      });
    }
  };

  async DeleteCalendarResource(id: string) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.DeleteCalendarResourceRequest}`, {
      data: {"Body": {"DeleteCalendarResourceRequest": {"_jsns": "urn:zimbraAdmin", "id": id}}, "Header": {"context": {"_jsns": "urn:zimbra", "account": {"by": "name", "_content": this.getAdminAccount()}}}},
    });
  };


  async DeleteDistributionList(id) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.DeleteDistributionListRequest}`, {
      data: {"Body": {"DeleteDistributionListRequest": {"_jsns": "urn:zimbraAdmin", "id": id}}, "Header": {"context": {"_jsns": "urn:zimbra", "account": {"by": "name", "_content": this.getAdminAccount()}}}},
    });
  };

  // Initialising a domain for delegated admins creates distribution lists in it (__domain_admins,
  // __users_admins, __delegated_admins, ...). A domain that still has any cannot be deleted
  // ("domain not empty"), so every list of the test domain is deleted first.
  async DeleteDistributionLists(domainName: string) {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.SearchDirectoryRequest}`, {
      data: {"Body": {"SearchDirectoryRequest": {"_jsns": "urn:zimbraAdmin", "domain": domainName, "types": "distributionlists", "limit": 100, "offset": 0, "attrs": "zimbraId"}},
        "Header": {"context": {"_jsns": "urn:zimbra", "account": {"by": "name", "_content": this.getAdminAccount()}}}},
    });
    expect(response.ok(), `Listing the distribution lists of ${domainName} should succeed: ${response.status()} ${(await response.text()).slice(0, 300)}`).toBeTruthy();
    const lists: Array<{id: string, name: string}> = (await response.json()).Body.SearchDirectoryResponse?.dl ?? [];
    for (const list of lists) {
      await this.DeleteDistributionList(list.id);
    }
    console.log(`Deleted ${lists.length} distribution lists of ${domainName}`);
  };

  // Deletes a domain that a test created: its accounts, its distribution lists, then the
  // domain, and waits until the domain list no longer has it. Does nothing if the
  // domain does not exist (the test failed before creating it).
  async DeleteTestDomain(domainName: string): Promise<void> {
    await this.RestoreAdminSession();
    const hasDomain = async () => (await this.accountAPI.GetAdminNames()).some((domain: {name: string}) => domain.name === domainName);
    const domain = (await this.accountAPI.GetAdminNames()).find((item: {name: string}) => item.name === domainName);
    if (!domain) {
      return;
    }
    const accountIds = await this.accountAPI.GetAccountIDs(domainName);
    if (accountIds.length > 0) {
      await this.DeleteAccount(accountIds);
    }
    await this.DeleteDistributionLists(domainName);
    await this.DeleteDomain(domain.id);
    await expect.poll(hasDomain, {message: `Domain ${domainName} should be deleted`, timeout: 15_000}).toBe(false);
  };

  // The API calls use the page's cookies. A test can change them by logging in as another
  // account (ATC02-06-07 logs in as a delegated admin), so log in again as the full admin and
  // put its cookie back. The login page also sets ZX_AUTH_TOKEN, which the server uses before
  // ZM_ADMIN_AUTH_TOKEN: left in place, the calls run as the delegated admin, who can see its
  // own domain but whose token dies when its account is deleted ("auth credentials have expired").
  async RestoreAdminSession(): Promise<void> {
    const authToken = await AdminApiLoginMethod(this.getAdminAccount(), BaseTest.playwrightProjectsData.adminUsers.zextras.password);
    await this.page.context().clearCookies({name: /^(ZM_ADMIN_AUTH_TOKEN|ZX_AUTH_TOKEN)$/});
    await this.page.context().addCookies([
      {name: 'ZM_ADMIN_AUTH_TOKEN', value: authToken, url: this.baseAdminUrl, secure: true, httpOnly: true},
    ]);
  };

  async BatchRequestForDeleteGroups(id: string) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.BatchRequest}`, {
      data: {"Body": {"BatchRequest": {"DeleteDistributionListRequest": [], "DeleteCalendarResourceRequest": [], "DeleteAccountRequest": [{"id": id, "_jsns": "urn:zimbraAdmin"}], "_jsns": "urn:zimbra"}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "35897", "_content": "35897"}, "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS"}}}},
    });
  };

  async RevokeDelegationByEmail(delegatingUser: string, delegatedUserEmail: string) {
    const responseGetId = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}GetAccountRequest`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: "urn:zimbraAdmin",
            account: { by: "name", _content: delegatedUserEmail }
          }
        }
      }
    });
    
    const body = await responseGetId.json();
    const delegatedZid = body.Body.GetAccountResponse.account[0].id;

    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.BatchRequest}`, {
      data: {
        Body: {
          BatchRequest: {
            _jsns: "urn:zimbra",
            FolderActionRequest: [
              {
                _jsns: "urn:zimbraMail",
                action: { id: "1", op: "!grant", zid: delegatedZid }
              }
            ],
            RevokeRightRequest: []
          }
        },
        Header: {
          context: {
            _jsns: "urn:zimbra",
            account: { by: "name", _content: delegatingUser }
          }
        }
      }
    });
  }

  async DeleteDomainQuota(domainName: string = BaseTest.domain): Promise<void> {
    const domainId = await this.GetDomainId(domainName);
    
    await this.page.request.delete(
      `${this.baseAdminUrl}/services/storages/admin/quota/config/domains/${domainId}`, { timeout: 60000 }
    );
  }
};
