import {expect, type Page} from '@playwright/test';
import {getResponseBody, USER_SOAP_REQUESTS, USER_SOAP_URL} from '../BaseAPI';

export function settingsTabApi(page: Page) {
  // Fails when the server does not save the settings, so a test never goes on with the old ones.
  async function settingsTabApi(currentLogin: string, darkMode = 'disabled'): Promise<void> {
    const response = await page.request.post(`${USER_SOAP_URL}${USER_SOAP_REQUESTS.BatchRequest}`, {
      data: {
        Body: {
          BatchRequest: {
            _jsns: 'urn:zimbra',
            ModifyPropertiesRequest: {
              _jsns: 'urn:zimbraAccount',
              prop: [
                {name: 'zappDarkreaderMode', zimlet: 'carbonio-shell-ui', _content: darkMode},
                {name: 'mailNotificationSound', zimlet: 'carbonio-mails-ui', _content: 'TRUE'},
              ],
            },
            ModifyPrefsRequest: {
              _jsns: 'urn:zimbraAccount',
              _attrs: {
                // The end-user Settings save the dark mode in this preference; the zappDarkreaderMode
                // property above is what older shells read.
                carbonioPrefDarkMode: darkMode,
                zimbraPrefLocale: 'en',
                zimbraPrefOutOfOfficeReplyEnabled: 'FALSE',
                zimbraPrefTimeZoneId: 'UTC',
                zimbraPrefOutOfOfficeSuppressExternalReply: 'FALSE',
                zimbraPrefOutOfOfficeExternalReplyEnabled: 'FALSE',
                zimbraPrefHtmlEditorDefaultFontFamily: 'arial, helvetica, sans-serif',
                zimbraPrefHtmlEditorDefaultFontSize: '12pt',
                zimbraPrefComposeFormat: 'html',
                zimbraPrefShowAllNewMailNotifications: 'FALSE',
                zimbraPrefMailSendReadReceipts: 'prompt',
                zimbraPrefDedupeMessagesSentToSelf: 'dedupeNone',
                zimbraPrefMessageIdDedupingEnabled: 'TRUE',
                zimbraPrefCalendarForwardInvitesTo: '',
              },
            },
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            session: {id: '12483', _content: '12483'},
            account: {by: 'name', _content: `${currentLogin}`},
            userAgent: {
              name: 'CarbonioWebClient - Chrome 123.0.0.0 (Windows)',
              version: '24.5.0_ZEXTRAS_202404 carbonio 20240412-1329 FOSS',
            },
          },
        },
      },
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, 'BatchRequest should not return a SOAP Fault').toBeUndefined();
    expect(body.Body?.BatchResponse?.Fault, 'The settings should be saved without a SOAP Fault').toBeUndefined();
    expect(response.ok(), 'BatchRequest should succeed').toBe(true);
  }

  return {
    settingsTabApi,
  };
}
