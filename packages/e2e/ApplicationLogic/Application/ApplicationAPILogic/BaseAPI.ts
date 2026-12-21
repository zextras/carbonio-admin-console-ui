import {expect, type APIResponse, type Page} from '@playwright/test';

export const USER_SOAP_URL = 'service/soap/';

export const USER_SOAP_REQUESTS = {
  SearchRequest: 'SearchRequest',
  ItemActionRequest: 'ItemActionRequest',
  FolderActionRequest: 'FolderActionRequest',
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

// Replies of a server that is briefly unavailable (rate limited, or the proxy finding no mailbox while it
// restarts). Only these are retried: any other failure, such as a SOAP Fault, fails the call at once.
const TRANSIENT_STATUSES = new Set([429, 502, 503, 504]);
// How long the server may stay unavailable before the call fails, well within the test timeout.
const TransientRetryTimeout = 30_000;

// Posts an end-user SOAP request: 1 s before the first retry of a transient failure, 2 s before each later one.
async function soapPost(page: Page, endpoint: string, data: object): Promise<APIResponse> {
  const url = `${USER_SOAP_URL}${endpoint}`;
  let response: APIResponse | undefined;
  await expect(async () => {
    response = await page.request.post(url, {data});
    expect(TRANSIENT_STATUSES.has(response.status()), `SOAP ${endpoint} should not find the server unavailable`).toBe(
      false,
    );
  }).toPass({intervals: [1000, 2000], timeout: TransientRetryTimeout});
  if (!response?.ok()) {
    throw new Error(`SOAP ${endpoint} failed (${response?.status()}): ${(await response?.text())?.slice(0, 200)}`);
  }
  return response;
}

export async function itemActionRequest(page: Page, id: string, user: string, action = 'delete'): Promise<void> {
  await soapPost(page, USER_SOAP_REQUESTS.ItemActionRequest, {
    Body: {ItemActionRequest: {_jsns: 'urn:zimbraMail', action: {op: action, id}}},
    Header: {context: {_jsns: 'urn:zimbra', account: {by: 'name', _content: user}}},
  });
}
