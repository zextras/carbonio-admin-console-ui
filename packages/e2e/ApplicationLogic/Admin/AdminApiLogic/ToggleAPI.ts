import {expect, type Page} from '@playwright/test';
import {SOAP_REQUESTS, SOAP_URL, adminAccount, getResponseBody} from './BaseAdminAPI';

// Global config (ModifyConfigRequest) attributes. Every change fails if the server refuses it, so an attribute
// that is not a global config one (e.g. an account attribute) fails here instead of being silently ignored.
export function toggleApi(page: Page, domain: string) {
  const admin = adminAccount(domain);

  // Sets a global config attribute to a raw value; an empty value removes it.
  async function setConfigAttribute(name: string, value: string) {
    const response = await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyConfigRequest}`, {
      data: {
        Body: {
          ModifyConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: [{n: name, _content: value}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}},
        },
      },
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, `ModifyConfigRequest for ${name} should not return a SOAP Fault`).toBeUndefined();
    expect(response.ok(), `ModifyConfigRequest for ${name} should succeed`).toBe(true);
  }

  async function enableToggle(toggleName: string) {
    await setConfigAttribute(toggleName, 'TRUE');
  }

  async function disableToggle(toggleName: string) {
    await setConfigAttribute(toggleName, 'FALSE');
  }

  return {
    enableToggle,
    disableToggle,
    setConfigAttribute,
  };
}
