import {Page} from '@playwright/test';
import {BaseAdminAPI} from './BaseAdminAPI';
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

  async DeleteSystemAccounts(domainName: string) {
    const systemAccounts = [
      `__users_admins@${domainName}`,
      `__domain_admins@${domainName}`,
      `__groups_admins@${domainName}`,
      `__helpdesk_admins@${domainName}`,
    ];
    for (const accountEmail of systemAccounts) {
      try {
        console.log('Deleting system account:', accountEmail);
        await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.DeleteAccountRequest}`, {
          data: {"Body": {"DeleteAccountRequest": {"_jsns": "urn:zimbraAdmin", "name": accountEmail}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "34004", "_content": "34004"}, "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 202509 FOSS"}}}},
        });
        console.log('Successfully deleted system account:', accountEmail);
      } catch (error) {
        console.log('System account not found or already deleted:', accountEmail);
      }
    }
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
