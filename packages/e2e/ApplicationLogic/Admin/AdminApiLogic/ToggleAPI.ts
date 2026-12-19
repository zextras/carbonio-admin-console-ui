import {expect, type Page} from '@playwright/test';
import {SOAP_REQUESTS, SOAP_URL, adminAccount, getResponseBody} from './BaseAdminAPI';

export function toggleApi(page: Page, domain: string) {
  const admin = adminAccount(domain);

  async function enableToggle(toggleName: string) {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyConfigRequest}`, {
      data: {
        Body: {
          ModifyConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: [{n: toggleName, _content: 'TRUE'}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}},
        },
      },
    });
  }

  async function disableToggle(toggleName: string) {
    await page.request.post(`${SOAP_URL}${SOAP_REQUESTS.ModifyConfigRequest}`, {
      data: {
        Body: {
          ModifyConfigRequest: {
            _jsns: 'urn:zimbraAdmin',
            a: [{n: toggleName, _content: 'FALSE'}],
          },
        },
        Header: {
          context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: admin}},
        },
      },
    });
  }

  // Sets a global config attribute to a raw value; an empty value removes it. Fails if the server refuses it.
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

  return {
    enableToggle,
    disableToggle,
    setConfigAttribute,
  };
}
