import {BaseAPI} from "../BaseAPI";

export class SettingsTabAPI extends BaseAPI {
  constructor(page) {
    super(page);
  };
  async SettingsTabAPI(currentLogin, darkMode = "disabled") {
    await this.page.request.post(`${this.soapServiceUrl}${this.BatchRequest}`, {
      data: {
        "Body": {
          "BatchRequest": {
            "_jsns": "urn:zimbra",
            "ModifyPropertiesRequest": {
              "_jsns": "urn:zimbraAccount",
              "prop": [
                {
                  "name": "zappDarkreaderMode",
                  "zimlet": "carbonio-shell-ui",
                  "_content": darkMode
                },
                {
                  "name": "mailNotificationSound",
                  "zimlet": "carbonio-mails-ui",
                  "_content": "TRUE"
                }
              ]
            },
            "ModifyPrefsRequest": {
              "_jsns": "urn:zimbraAccount",
              "_attrs": {
                "zimbraPrefLocale": "en",
                "zimbraPrefOutOfOfficeReplyEnabled": "FALSE",
                "zimbraPrefTimeZoneId": "UTC",                
                "zimbraPrefOutOfOfficeSuppressExternalReply": "FALSE",
                "zimbraPrefOutOfOfficeExternalReplyEnabled": "FALSE",
                "zimbraPrefHtmlEditorDefaultFontFamily": "arial, helvetica, sans-serif",
                "zimbraPrefHtmlEditorDefaultFontSize": "12pt",
                "zimbraPrefComposeFormat": "html",
                "zimbraPrefShowAllNewMailNotifications": "FALSE",
                "zimbraPrefMailSendReadReceipts": "prompt", 
                "zimbraPrefDedupeMessagesSentToSelf": "dedupeNone",
                "zimbraPrefMessageIdDedupingEnabled": "TRUE", 
                "zimbraPrefCalendarForwardInvitesTo": "",            
              }
            }
          }
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "session": {
              "id": "12483",
              "_content": "12483"
            },
            "account": {
              "by": "name",
              "_content": `${currentLogin}`
            },
            "userAgent": {
              "name": "CarbonioWebClient - Chrome 123.0.0.0 (Windows)",
              "version": "24.5.0_ZEXTRAS_202404 carbonio 20240412-1329 FOSS"
            }
          }
        }
      }
    });
  };

  async DeleteActiveFilters (currentLogin) {
    await this.page.request.post(`${this.soapServiceUrl}ModifyFilterRulesRequest`, {
      data: {
        "Body": {
          "ModifyFilterRulesRequest": {
            "filterRules": [{
              "filterRule": []
            }],
            "_jsns": "urn:zimbraMail"
          }
        },
        "Header": {
          "context": {
            "_jsns": "urn:zimbra",
            "session": {
              "id": "1291",
              "_content": "1291"
            },
            "account": {
              "by": "name",
              "_content": `${currentLogin}`
            },
            "userAgent": {
              "name": "CarbonioWebClient - Chrome 145.0.0.0 (Windows)",
              "version": "25.12.0_ZEXTRAS_202512 carbonio 202512 FOSS"
            }
          }
        }
      }
    });
  };

  async SetSendTime(user: string, delay: string) {
    await this.page.request.post(`${this.soapServiceUrl}${this.BatchRequest}`, {
      data: `<?xml version="1.0" encoding="utf-8"?>
      <soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope">
          <soap:Header>
              <context xmlns="urn:zimbra">
                  <userAgent name="CarbonioWebClient - Chrome 148.0.0.0 (Windows)" version="4.26.0_ZEXTRAS_202605 carbonio 202605 FOSS"/>
                  <session id=""/>
                  <account by="name">${user}</account>
                  <format type="js"/>
              </context>
          </soap:Header>
          <soap:Body>
              <BatchRequest xmlns="urn:zimbra" onerror="stop">
                  <ModifyPropertiesRequest xmlns="urn:zimbraAccount">
                      <prop name="mails_snackbar_delay" zimlet="carbonio-mails-ui">${delay}</prop>
                  </ModifyPropertiesRequest>
              </BatchRequest>
          </soap:Body>
      </soap:Envelope>`,
    });
  }
};
