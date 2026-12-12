import type {Page} from '@playwright/test';
import {USER_SOAP_REQUESTS, USER_SOAP_URL, getResponseBody, itemActionRequest} from '../BaseAPI';

const MAIL_FOLDER_IDS = {
  Inbox: '2',
  Junk: '4',
  Sent: '5',
  Draft: '6',
  Trash: '3',
  Archive: '20',
} as const;

export function mailsApi(page: Page) {
  async function getMailIds(user: string): Promise<Array<string>> {
    const mailIds: Array<string> = [];
    for (const folderId of Object.values(MAIL_FOLDER_IDS)) {
      const response = await page.request.post(`${USER_SOAP_URL}${USER_SOAP_REQUESTS.SearchRequest}`, {
        data: {
          Body: {
            SearchRequest: {
              query: `inId:"${folderId}"`,
              _jsns: 'urn:zimbraMail',
            },
          },
          Header: {
            context: {
              _jsns: 'urn:zimbra',
              account: {by: 'name', _content: user},
            },
          },
        },
      });
      const body = await getResponseBody(response);
      if (body.Body.SearchResponse.c) {
        const mails: Array<{id: string}> = body.Body.SearchResponse.c;
        mailIds.push(...mails.map((mail) => mail.id));
      }
    }
    return mailIds;
  }

  // Number of messages in the signed-in user's mailbox that match a search query, e.g. `in:sent subject:"x"`.
  async function countMessages(query: string): Promise<number> {
    const response = await page.request.post(`${USER_SOAP_URL}${USER_SOAP_REQUESTS.SearchRequest}`, {
      data: {
        Body: {SearchRequest: {_jsns: 'urn:zimbraMail', types: 'message', limit: 100, query}},
        Header: {context: {_jsns: 'urn:zimbra'}},
      },
    });
    const body = await getResponseBody(response);
    const messages: Array<unknown> = body.Body.SearchResponse.m ?? [];
    return messages.length;
  }

  async function deleteMailsViaApi(user: string): Promise<void> {
    const mailIds = await getMailIds(user);
    for (const id of mailIds) {
      await itemActionRequest(page, id, user);
    }
  }

  return {
    countMessages,
    deleteMailsViaApi,
  };
}
