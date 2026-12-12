import {expect, type APIResponse, type Page} from '@playwright/test';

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

// Retries a failed request until the time limit: 1 s before the first retry, 2 s before each later one.
async function soapPost(page: Page, endpoint: string, data: object): Promise<APIResponse> {
  const url = `${USER_SOAP_URL}${endpoint}`;
  let response: APIResponse | undefined;
  await expect(async () => {
    const posted = await page.request.post(url, {data, timeout: 30000});
    if (!posted.ok()) {
      throw new Error(`SOAP ${endpoint} failed (${posted.status()}): ${(await posted.text()).slice(0, 200)}`);
    }
    response = posted;
  }).toPass({intervals: [1000, 2000], timeout: 100_000});
  if (!response) {
    throw new Error(`SOAP ${endpoint} returned no response`);
  }
  return response;
}

export async function itemActionRequest(page: Page, id: string, user: string, action = 'delete'): Promise<void> {
  await soapPost(page, USER_SOAP_REQUESTS.ItemActionRequest, {
    Body: {ItemActionRequest: {_jsns: 'urn:zimbraMail', action: {op: action, id}}},
    Header: {context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: user}}},
  });
}
