import {Page} from 'playwright';
import {BaseAdminAPI} from './BaseAdminAPI';

export class CosApi extends BaseAdminAPI {
  defaultToggleStatesMap = new Map();

  CosToggles = {
    SaveToSent: 'zimbraPrefSaveToSent',
  };


  constructor(page: Page) {
    super(page);
    this.defaultToggleStatesMap.set("carbonioFeatureMailsAppEnabled","TRUE")
                               .set("zimbraFeatureOutOfOfficeReplyEnabled", "TRUE")
                               .set("zimbraFeatureSignaturesEnabled", "TRUE")
                               .set("zimbraFeatureMobileSyncEnabled", "TRUE")
                               .set("zimbraFeatureContactsEnabled", "TRUE")
                               .set("zimbraFeatureCalendarEnabled", "TRUE")
                               .set("carbonioFeatureFilesAppEnabled", "TRUE")
                               .set("zimbraFeatureOutOfOfficeReplyEnabled", "TRUE")
                               .set("carbonioFeatureTeamEnabled", "TRUE")
                               .set("carbonioFeatureChatsAppEnabled", "TRUE")
                               .set("carbonioFeatureTasksEnabled", "TRUE")
                               .set("zimbraFeatureOptionsEnabled", "FALSE")
                               .set("carbonioFeatureOTPMgmtEnabled", "TRUE")  
  };

  async createCos(name: string, description: string, notes: string) {
    let cosId;
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.CreateCosRequest}`, {
      data: {
        "Body": {
          "CreateCosRequest": {
            "_jsns": "urn:zimbraAdmin",
            "name": {"_content": `${name}`},
            "a": [
              {"n": "zimbraNotes", "_content": `${notes}`},
              {"n": "description", "_content": `${description}`},
              {"n": "cn", "_content": `${name}`}],
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "session": {"type": "admin", "id": "32036", "_content": "32036"},
            "account": {"by": "name", "_content": this.getAdminAccount()},
            "authToken": [{}],
            "userAgent": {"name": "CarbonioWebClient - Firefox 143.0 (Windows)", "version": "25.9.0_ZEXTRAS_202509 carbonio 20250902-1300 FOSS"},
          },
        },
      },
    });

    const body = await this.GetResponseBody(response);

    if (body.Body.CreateCosResponse.cos[0]) {
      cosId = body.Body.CreateCosResponse.cos[0].id;
    }

    return cosId;
  }

  async getCosIds(): Promise<string[]> {
    let cosIds;
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.SearchDirectoryRequest}`, {
      data: {
        "Body": {
          "SearchDirectoryRequest": {
            "_jsns": "urn:zimbraAdmin",
            "limit": 50,
            "offset": 0,
            "sortBy": "cn",
            "sortAscending": "1",
            "applyCos": "false",
            "applyConfig": "false",
            "attrs": "cn,description",
            "types": "coses",
            "query": {"_content": ""},
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "session": {"type": "admin", "id": "33897", "_content": "33897"},
            "account": {"by": "name", "_content": this.getAdminAccount()},
            "authToken": [{}],
            "userAgent": {"name": "CarbonioWebClient - Firefox 143.0 (Windows)", "version": "25.9.0_ZEXTRAS_202509 carbonio 20250902-1300 FOSS"},
          },
        },
      },
    });

    const body = await this.GetResponseBody(response);
    if (body.Body.SearchDirectoryResponse.cos) {
      cosIds = body.Body.SearchDirectoryResponse.cos.filter((cosItem: {name: string}) => !cosItem.name.includes("default") ).map((cosItem: {id: string}) => cosItem.id);
    }
    return cosIds;
  };

  async DeleteAllCustomCos() {
    const cosIds = await this.getCosIds();
    await Promise.all(cosIds.map(async (id) => await this.DeleteCosById(id)));
  }

  async DeleteCosById(id: string) {
    const resp = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.DeleteCosRequest}`, {
      data: {
        "Body": {
          "DeleteCosRequest": {
            "_jsns": "urn:zimbraAdmin",
            "id": {"_content": `${id}`},
          },
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "session": {"type": "admin", "id": "33980", "_content": "33980"},
            "account": {"by": "name", "_content": this.getAdminAccount()},
            "authToken": [{}],
            "userAgent": {"name": "CarbonioWebClient - Firefox 143.0 (Windows)", "version": "25.9.0_ZEXTRAS_202509 carbonio 20250902-1300 FOSS"},
          },
        },
      },
    });
  }

  async getCosIdByName(name: string) {
    const response = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.GetCosRequest}`, {
      data: {"Body": {"GetCosRequest": {"_jsns": "urn:zimbraAdmin", "cos": {"by": "name", "_content": name}}}, "Header": {"context": {"_jsns": "urn:zimbra", "account": {"by": "name", "_content": this.getAdminAccount()}, "authToken": [{}]}}},
    });

    const body = await this.GetResponseBody(response);
    return body.Body.GetCosResponse.cos[0].id;
  }

  async enableCosToggle(cosName: string, toggleName: string) {
    const cosId = await this.getCosIdByName(cosName);
    await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.UpdateCosRequest}`, {
      data: {"Body": {"ModifyCosRequest": {"_jsns": "urn:zimbraAdmin", "id": {"_content": cosId}, "a": [{"n": toggleName, "_content": "TRUE"}]}}, "Header": {"context": {"_jsns": "urn:zimbra", "account": {"by": "name", "_content": this.getAdminAccount()}, "authToken": [{}]}}},
    });
  }

  async updateCosById(id:string) {
    const resp = await this.page.request.post(`${this.baseAdminUrl}${this.soapServiceUrl}${this.UpdateCosRequest}`, {
      data: {
        "Body":{
          "ModifyCosRequest":{
            "_jsns":"urn:zimbraAdmin",
            "id":{"_content":"66135938-8dc8-42a5-a2be-66d4708cf639"},
            "a":[
              {"n":"carbonioFeatureMailsAppEnabled","_content":"TRUE"},
              {"n":"zimbraFeatureOutOfOfficeReplyEnabled","_content":"TRUE"},
              {"n":"zimbraFeatureSignaturesEnabled","_content":"TRUE"},
              {"n":"zimbraFeatureMobileSyncEnabled","_content":"FALSE"},
              {"n":"zimbraFeatureContactsEnabled","_content":"TRUE"},
              {"n":"zimbraFeatureCalendarEnabled","_content":"TRUE"},
              {"n":"carbonioFeatureFilesAppEnabled","_content":"TRUE"},
              {"n":"carbonioFeatureFilesEnabled","_content":"TRUE"},
              {"n":"carbonioFeatureTeamEnabled","_content":"TRUE"},
              {"n":"carbonioFeatureChatsAppEnabled","_content":"TRUE"},
              {"n":"carbonioFeatureTasksEnabled","_content":"TRUE"},
              {"n":"zimbraFeatureOptionsEnabled","_content":"FALSE"},
              {"n":"carbonioFeatureOTPMgmtEnabled","_content":"TRUE"}
            ]
          }
        },"Header":{
          "context":{
            "_jsns":"urn:zimbra",
            "session":{"type":"admin","id":"32700","_content":"32700"},
            "account":{"by":"name","_content": this.getAdminAccount()},
            "authToken": [{},],
            "userAgent":{"name":"CarbonioWebClient - Firefox 144.0 (Windows)","version":"25.9.0_ZEXTRAS_202509 carbonio 20250902-1300 FOSS"}
          }
        }
      }
    });
  }
};
