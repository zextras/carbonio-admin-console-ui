import type {APIResponse, Page} from '@playwright/test';

export const USER_SOAP_URL = 'service/soap/';

export const USER_SOAP_REQUESTS = {
  SearchRequest: 'SearchRequest',
  ItemActionRequest: 'ItemActionRequest',
  BatchRequest: 'BatchRequest',
} as const;

export async function getResponseBody(response: APIResponse) {
  const text = (await response.body()).toString();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Invalid JSON response (${response.status()}): ${text.slice(0, 200)}`);
  }
}

async function soapPost(page: Page, endpoint: string, data: object): Promise<APIResponse> {
  const url = `${USER_SOAP_URL}${endpoint}`;
  let lastError: Error | undefined;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await page.request.post(url, {data, timeout: 30000});
      if (response.ok()) {
        return response;
      }
      lastError = new Error(`SOAP ${endpoint} failed (${response.status()}): ${(await response.text()).slice(0, 200)}`);
    } catch (error) {
      lastError = error as Error;
    }
    if (attempt < 2) {
      await page.waitForTimeout(1000 * (attempt + 1));
    }
  }
  throw lastError ?? new Error(`SOAP ${endpoint} failed`);
}

export async function itemActionRequest(page: Page, id: string, user: string, action = 'delete'): Promise<void> {
  await soapPost(page, USER_SOAP_REQUESTS.ItemActionRequest, {
    Body: {ItemActionRequest: {_jsns: 'urn:zimbraMail', action: {op: action, id}}},
    Header: {context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: user}}},
  });
}
