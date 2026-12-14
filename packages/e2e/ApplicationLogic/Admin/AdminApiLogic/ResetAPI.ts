import type {Page} from '@playwright/test';
import {SOAP_REQUESTS, SOAP_URL, adminAccount, baseAdminApi} from './BaseAdminAPI';

export function resetApi(page: Page, domain: string) {
  const admin = adminAccount(domain);

  const base = baseAdminApi(page, domain);

  async function resetGlobalTheme() {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyConfigRequest}`, {
      data: {
        Body: {
          ModifyConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: [
              {n: 'carbonioWebUiDarkMode', _content: 'FALSE'},
              {n: 'carbonioWebUiLoginLogo', _content: ''},
              {n: 'carbonioWebUiDarkLoginLogo', _content: ''},
              {n: 'carbonioWebUiLoginBackground', _content: ''},
              {n: 'carbonioWebUiDarkLoginBackground', _content: ''},
              {n: 'carbonioWebUiAppLogo', _content: ''},
              {n: 'carbonioWebUiDarkAppLogo', _content: ''},
              {n: 'carbonioWebUiFavicon', _content: ''},
              {n: 'carbonioWebUiTitle', _content: ''},
              {n: 'carbonioWebUiDescription', _content: ''},
              {n: 'carbonioAdminUiLoginLogo', _content: ''},
              {n: 'carbonioAdminUiDarkLoginLogo', _content: ''},
              {n: 'carbonioAdminUiAppLogo', _content: ''},
              {n: 'carbonioAdminUiDarkAppLogo', _content: ''},
              {n: 'carbonioAdminUiBackground', _content: ''},
              {n: 'carbonioAdminUiDarkBackground', _content: ''},
              {n: 'carbonioAdminUiFavicon', _content: ''},
              {n: 'carbonioAdminUiTitle', _content: ''},
              {n: 'carbonioAdminUiDescription', _content: ''},
              {n: 'carbonioWebUiPrimaryColor', _content: ''},
            ],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
  }

  async function resetSpamSubjectPrefix() {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyConfigRequest}`, {
      data: {
        Body: {
          ModifyConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: [{n: 'zimbraSpamSubjectTag', _content: ''}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
  }

  async function resetDomainTheme() {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyDomainRequest}`, {
      data: {
        Body: {
          ModifyDomainRequest: {
            id: await base.getDomainId(),
            _jsns: 'urn:zimbraAdmin',
            a: [
              {n: 'carbonioWebUiDarkMode', _content: 'FALSE'},
              {n: 'carbonioWebUiLoginLogo', _content: ''},
              {n: 'carbonioWebUiDarkLoginLogo', _content: ''},
              {n: 'carbonioWebUiLoginBackground', _content: ''},
              {n: 'carbonioWebUiDarkLoginBackground', _content: ''},
              {n: 'carbonioWebUiAppLogo', _content: ''},
              {n: 'carbonioWebUiDarkAppLogo', _content: ''},
              {n: 'carbonioWebUiFavicon', _content: ''},
              {n: 'carbonioWebUiTitle', _content: ''},
              {n: 'carbonioWebUiDescription', _content: ''},
              {n: 'carbonioAdminUiLoginLogo', _content: ''},
              {n: 'carbonioAdminUiDarkLoginLogo', _content: ''},
              {n: 'carbonioAdminUiAppLogo', _content: ''},
              {n: 'carbonioAdminUiDarkAppLogo', _content: ''},
              {n: 'carbonioAdminUiBackground', _content: ''},
              {n: 'carbonioAdminUiDarkBackground', _content: ''},
              {n: 'carbonioAdminUiFavicon', _content: ''},
              {n: 'carbonioAdminUiTitle', _content: ''},
              {n: 'carbonioAdminUiDescription', _content: ''},
            ],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
  }

  // What the White-label Settings send for Dark Mode: Enabled, on the test domain and on the global config.
  async function enableDomainDarkMode() {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyDomainRequest}`, {
      data: {
        Body: {
          ModifyDomainRequest: {
            id: await base.getDomainId(),
            _jsns: 'urn:zimbraAdmin',
            a: [{n: 'carbonioWebUiDarkMode', _content: 'TRUE'}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
  }

  async function enableGlobalDarkMode() {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyConfigRequest}`, {
      data: {
        Body: {
          ModifyConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: [{n: 'carbonioWebUiDarkMode', _content: 'TRUE'}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}, authToken: [{}]},
        },
      },
    });
  }

  return {
    resetGlobalTheme,
    resetSpamSubjectPrefix,
    resetDomainTheme,
    enableDomainDarkMode,
    enableGlobalDarkMode,
  };
}
