import type {Page} from '@playwright/test';
import {SOAP_REQUESTS, SOAP_URL} from './BaseAdminAPI';

export function delegatesApi(page: Page) {
  async function setDelegateReadAndSendAs(targetAccount: string, granteeAccount: string) {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.BatchRequest}`, {
      data: {
        Body: {
          BatchRequest: {
            _jsns: 'urn:zimbra',
            FolderActionRequest: [
              {
                _jsns: 'urn:zimbraMail',
                action: {
                  op: 'grant',
                  id: '1',
                  grant: {
                    perm: 'rwidxa',
                    gt: 'usr',
                    d: granteeAccount,
                  },
                },
              },
            ],
            GrantRightRequest: [
              {
                _jsns: 'urn:zimbraAdmin',
                target: {type: 'account', by: 'name', _content: targetAccount},
                grantee: {type: 'usr', by: 'name', _content: granteeAccount},
                right: {_content: 'sendAs'},
              },
            ],
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            account: {by: 'name', _content: targetAccount},
            userAgent: {name: 'CarbonioWebClient - Chrome 148.0.0.0 (Windows)', version: ''},
          },
        },
      },
    });
  }

  async function clearDelegateRights(targetAccount: string, granteeAccount: string, granteeId: string) {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.BatchRequest}`, {
      data: {
        Body: {
          BatchRequest: {
            _jsns: 'urn:zimbra',
            FolderActionRequest: [
              {
                _jsns: 'urn:zimbraMail',
                action: {op: '!grant', id: '1', zid: granteeId},
              },
            ],
            RevokeRightRequest: [
              {
                _jsns: 'urn:zimbraAdmin',
                target: {type: 'account', by: 'name', _content: targetAccount},
                grantee: {type: 'usr', by: 'name', _content: granteeAccount},
                right: {_content: 'sendAs'},
              },
            ],
          },
        },
        Header: {
          context: {
            _jsns: 'urn:zimbra',
            account: {by: 'name', _content: targetAccount},
            userAgent: {name: 'CarbonioWebClient - Chrome 148.0.0.0 (Windows)', version: ''},
          },
        },
      },
    });
  }

  return {
    setDelegateReadAndSendAs,
    clearDelegateRights,
  };
}
