import {Page} from '@playwright/test';
import {expect} from 'playwright/test';
import {BaseAdminAPI} from './BaseAdminAPI';
import {BaseTest} from '../../../TestsLogic/BaseTest';

export class AccountAPI extends BaseAdminAPI {
  constructor(page: Page) {
    super(page);
  };

  async ResetAccountQuota(id: string, accountQuota = this.AccountQuota.Unlimited) {
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        "Body": {
          "ModifyAccountRequest": {
            "_jsns": "urn:zimbraAdmin",
            "id": `${id}`,
            "a": accountQuota,
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "session": {
              "type": "admin",
              "id": `32000`,
              "_content": `32000`,
            },
            "account": {
              "by": "name",
              "_content": this.getAdminAccount(),
            },
            "userAgent": {
              "name": "CarbonioWebClient - Chrome 126.0.0.0 (Windows)",
              "version": "24.7.0_ZEXTRAS_202406 carbonio 20240618-0941 FOSS",
            },
            "authToken": [
              {},
            ],
          },
        },
      },
    });
  };

  AccountQuota = {
    Unlimited: [
      {
        "n": "zimbraMailQuota",
        "_content": "0",
      },
    ],
    Limited: [
      {
        "n": "zimbraMailQuota",
        "_content": "1073741824",
      },
    ],
  };

  private getSoapContext() {
    return {
      _jsns: 'urn:zimbra',
      account: { by: 'name', _content: this.getAdminAccount() },
      authToken: [{}],
    };
  }

  private normalizeAccountAttrs(attrs: unknown): Array<{ n: string; _content?: string; content?: string }> {
    if (!attrs) {
      return [];
    }
    return Array.isArray(attrs) ? attrs : [attrs as { n: string; _content?: string; content?: string }];
  }

  private getAttrValue(attr: { n: string; _content?: string; content?: string } | string): string {
    if (typeof attr === 'string') {
      return attr;
    }
    return String(attr._content ?? attr.content ?? '');
  }

  async createAccount(name: string, password: string): Promise<{ id: string; name: string }> {
    const response = await this.page.request.post(
      `${this.baseAdminUrl}${this.soapServiceUrl}${this.CreateAccountRequest}`,
      {
        data: {
          Body: {
            CreateAccountRequest: {
              _jsns: 'urn:zimbraAdmin',
              name: { _content: name },
              password: { _content: password },
            },
          },
          Header: {
            context: this.getSoapContext(),
          },
        },
      }
    );
    expect(response.ok(), 'CreateAccountRequest не вернул успешный ответ').toBeTruthy();
    const body = await this.GetResponseBody(response);
    const raw = body.Body?.CreateAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    expect(account?.id, 'В ответе нет id аккаунта').toBeTruthy();
    expect(account?.name, 'В ответе нет name аккаунта').toBeTruthy();
    return { id: account.id, name: account.name };
  }

  async getAccountIdByGetAccount(accountNameOrEmail: string): Promise<string> {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.GetAccountRequest}`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            account: { by: 'name', _content: accountNameOrEmail },
          },
        },
        Header: {
          context: this.getSoapContext(),
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    const body = await this.GetResponseBody(response);
    const raw = body.Body?.GetAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    if (account?.id) {
      return account.id;
    }
    throw new Error(`Account "${accountNameOrEmail}" not found (GetAccountRequest).`);
  }

  async getCalendarResourceId(email: string): Promise<string | undefined> {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.GetCalendarResourceRequest}`, {
      data: {
        Body: {
          GetCalendarResourceRequest: {
            _jsns: 'urn:zimbraAdmin',
            calresource: { by: 'name', _content: email },
          },
        },
        Header: {
          context: this.getSoapContext(),
        },
      },
    });
    if (!response.ok()) {
      return undefined;
    }
    const body = await this.GetResponseBody(response);
    return body.Body.GetCalendarResourceResponse.calresource[0].id;
  }

  async getDistributionListId(email: string): Promise<string | undefined> {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.GetDistributionListRequest}`, {
      data: {
        Body: {
          GetDistributionListRequest: {
            _jsns: 'urn:zimbraAdmin',
            dl: { by: 'name', _content: email },
          },
        },
        Header: {
          context: this.getSoapContext(),
        },
      },
    });
    if (!response.ok()) {
      return undefined;
    }
    const body = await this.GetResponseBody(response);
    return body.Body.GetDistributionListResponse.dl[0].id;
  }

  async getAccountStatus(accountNameOrEmail: string): Promise<string> {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.GetAccountRequest}`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            account: { by: 'name', _content: accountNameOrEmail },
          },
        },
        Header: {
          context: this.getSoapContext(),
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    const body = await this.GetResponseBody(response);
    const raw = body.Body?.GetAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    const statusAttr = this.normalizeAccountAttrs(account?.a).find((x) => x.n === 'zimbraAccountStatus');
    if (statusAttr) {
      return this.getAttrValue(statusAttr);
    }
    throw new Error(`zimbraAccountStatus not found for "${accountNameOrEmail}".`);
  }

  async getAccountDisplayName(accountNameOrEmail: string): Promise<string> {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.GetAccountRequest}`, {
      data: {
        Body: {
          GetAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            account: { by: 'name', _content: accountNameOrEmail },
          },
        },
        Header: {
          context: this.getSoapContext(),
        },
      },
    });
    expect(response.ok()).toBeTruthy();
    const body = await this.GetResponseBody(response);
    const raw = body.Body?.GetAccountResponse?.account;
    const account = Array.isArray(raw) ? raw[0] : raw;
    const displayNameAttr = this.normalizeAccountAttrs(account?.a).find((x) => x.n === 'displayName');
    return displayNameAttr ? this.getAttrValue(displayNameAttr) : '';
  }

  async setAccountStatus(accountId: string, status: 'active' | 'closed'): Promise<void> {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        Body: {
          ModifyAccountRequest: {
            _jsns: 'urn:zimbraAdmin',
            id: accountId,
            a: [{ n: 'zimbraAccountStatus', _content: status }],
          },
        },
        Header: {
          context: this.getSoapContext(),
        },
      },
    });
    expect(response.ok(), 'ModifyAccountRequest не вернул успешный ответ').toBeTruthy();
    const body = await this.GetResponseBody(response);
    expect(body.Body?.Fault, 'ModifyAccountRequest вернул SOAP Fault').toBeFalsy();
  }

  /**
   * Get account id by search (mail/cn/sn/...). Works with partial name, e.g. "test168".
   */
  async getAccountId(account: string) {
    const accounts = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        "Body": {
          "SearchDirectoryRequest": {
            "_jsns": "urn:zimbraAdmin",
            "applyConfig": "false",
            "applyCos": "false",
            "attrs": "displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraIsSystemAccount,zimbraIsExternalVirtualAccount,zimbraCreateTimestamp,zimbraLastLogonTimestamp,zimbraMailQuota,zimbraNotes,mail",
            "domain": BaseTest.domain,
            "limit": 10,
            "offset": 0,
            "query": `(|(mail=*${account}*)(cn=*${account}*)(sn=*${account}*)(gn=*${account}*)(displayName=*${account}*)(zimbraMailDeliveryAddress=*${account}*))`,
            "sortAscending": 1,
            "sortBy": "name",
            "types": "accounts",
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "account": {
              "_content": this.getAdminAccount(),
              "by": "name",
            },
            "authToken": [
              {},
            ],
            "session": {
              "_content": "32200",
              "id": "32200",
              "type": "admin",
            },
            "userAgent": {
              "name": "CarbonioWebClient - Chrome 126.0.0.0 (Windows)",
              "version": "24.7.0_ZEXTRAS_202406 carbonio 20240618-0941 FOSS",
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
    } else {
      throw new Error(`Account ${account} was not found!`);
    }
  };

  async GetAdminIDs() {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.SearchDirectoryRequest}`, {
      data: {"Body": {"SearchDirectoryRequest": {"_jsns": "urn:zimbraAdmin", "limit": 50, "offset": 0, "sortBy": "zimbraDomainName", "sortAscending": "1", "applyCos": "false", "applyConfig": "false", "attrs": "description,zimbraDomainName,zimbraDomainStatus,zimbraId,zimbraDomainType", "types": "domains", "query": {"_content": ""}}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "35516", "_content": "35516"}, "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS"}}}},
    });
    const body = await this.GetResponseBody(response);
    const domains = body.Body.SearchDirectoryResponse.domain;
    const filteredDomains = domains.filter((domain: {name: string}) => domain.name !== BaseTest.domain);
    const domainsIds = filteredDomains.map((domain: {id: string}) => domain.id);
    return domainsIds;
  };

  async GetAdminNames() {
    const responseDomain = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.SearchDirectoryRequest}`, {
      data: {"Body": {"SearchDirectoryRequest": {"_jsns": "urn:zimbraAdmin", "limit": 100, "offset": 0, "sortBy": "zimbraDomainName", "sortAscending": "1", "applyCos": "false", "applyConfig": "false", "attrs": "description,zimbraDomainName,zimbraDomainStatus,zimbraId,zimbraDomainType", "types": "domains", "query": {"_content": ""}}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "35516", "_content": "35516"}, "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 20250911-1208 FOSS"}}}},
    });
    const bodyDomain = await this.GetResponseBody(responseDomain);
    const domains = bodyDomain.Body.SearchDirectoryResponse.domain;
    const filteredDomainsName= domains.filter((domain: {name: string}) => domain.name !== BaseTest.domain);
    return filteredDomainsName;
  };

  async GetAccountIDs(domainName: string) {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.SearchDirectoryRequest}`, {
      data: {"Body": {"SearchDirectoryRequest": {"_jsns": "urn:zimbraAdmin", "offset": 0, "limit": 100, "applyCos": "false", "applyConfig": "false", "attrs": "displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraIsSystemAccount,zimbraIsExternalVirtualAccount,zimbraCreateTimestamp,zimbraLastLogonTimestamp,zimbraMailQuota,zimbraNotes,mail", "types": "accounts", "domain": domainName, "sortBy": "name", "sortAscending": 1}}, "Header": {"context": {"_jsns": "urn:zimbra", "session": {"type": "admin", "id": "33992", "_content": "33992"},               "account": {"by": "name", "_content": this.getAdminAccount()}, "userAgent": {"name": "CarbonioWebClient - Chrome 140.0.0.0 (Windows)", "version": "25.12.0_ZEXTRAS_202509 carbonio 202509 FOSS"}}}}});
    const body = await this.GetResponseBody(response);
    if (body.Body.SearchDirectoryResponse.account && body.Body.SearchDirectoryResponse.account.length > 0) {
      const accounts = body.Body.SearchDirectoryResponse.account.map((account: {id: string}) => account.id);
      return accounts;
    } else {
      return [];
    }
  };

  async restoreAccountConfiguration(account: string) {
    let id = await this.getAccountId(account);
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        "Body": {
          "ModifyAccountRequest":{
            "_jsns":"urn:zimbraAdmin",
            "id":`${id}`,
            "a":[
              {
                "n":"carbonioWscGroupChatCreation",
                "_content":"TRUE"
              },
              {
                "n":"carbonioFeatureWscEnabled",
                "_content":"TRUE"
              },
              {
                "n":"zimbraPrefSaveToSent",
                "_content":"TRUE"
              },
              {
                "n":"carbonioWscPrivateChatCreation",
                "_content":"TRUE"
              },
              {
                "n":"carbonioWscVideoCallEnabled",
                "_content":"TRUE"
              },
                            {
                "n":"carbonioWscShowUsersPresence",
                "_content":"TRUE"
              },
              {
                "n":"zimbraPrefLocale",
                "_content":"en"
              },
              {
                "n":"telephoneNumber",
                "_content":""
              },
              {
                "n":"mobile",
                "_content":""
              },
              {
                "n":"company",
                "_content":""
              },
              {
                "n":"title",
                "_content":""
              },
              {
                "n":"co",
                "_content":""
              },
              {
                "n":"l",
                "_content":""
              },
              {
                "n":"street",
                "_content":""
              },
            ]
          }
        },
        "Header":{
          "context":{
            "_jsns":"urn:zimbra",
            "account":{
              "by":"name",
              "_content": this.getAdminAccount()
            },
            "userAgent":{
              "name":"CarbonioWebClient - Firefox 147.0 (Windows)","version":""
            }
          }
        }
      }
    });
  }
  async disableAccountConfigurationToggle(account: string, toggleName: string) {
    let id = await this.getAccountId(account);
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.ModifyAccountRequest}`, {
      data: {
        "Body": {
          "ModifyAccountRequest":{
            "_jsns":"urn:zimbraAdmin",
            "id":`${id}`,
            "a":[
              {
                "n":`${toggleName}`,
                "_content":"FALSE"}
            ]
          }
        },
        "Header":{
          "context":{
            "_jsns":"urn:zimbra",
            "account":{
              "by":"name",
              "_content": this.getAdminAccount()
            },
            "userAgent":{
              "name":"CarbonioWebClient - Firefox 147.0 (Windows)","version":""
            }
          }
        }
      }
    });
  }  
};

