import {expect, type Page} from '@playwright/test';
import {USER_SOAP_REQUESTS, USER_SOAP_URL, getResponseBody, itemActionRequest} from '../BaseAPI';

const MAIL_FOLDER_IDS = {
  Inbox: '2',
  Junk: '4',
  Sent: '5',
  Draft: '6',
  Trash: '3',
  Archive: '20',
} as const;

// Ids of the system folders of a mailbox.
export const SENT_FOLDER_ID = '5';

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

  // Ids of the messages in the signed-in user's mailbox that match a search query, e.g. `in:sent subject:"x"`.
  async function messageIds(query: string): Promise<Array<string>> {
    const response = await page.request.post(`${USER_SOAP_URL}${USER_SOAP_REQUESTS.SearchRequest}`, {
      data: {
        Body: {SearchRequest: {_jsns: 'urn:zimbraMail', types: 'message', limit: 100, query}},
        Header: {context: {_jsns: 'urn:zimbra'}},
      },
    });
    const body = await getResponseBody(response);
    const messages: Array<{id: string}> = body.Body.SearchResponse.m ?? [];
    return messages.map((message) => message.id);
  }

  // Number of messages in the signed-in user's mailbox that match a search query.
  async function countMessages(query: string): Promise<number> {
    return (await messageIds(query)).length;
  }

  // Deletes for good the messages in the signed-in user's mailbox that match a search query, in any folder.
  async function deleteMessages(query: string): Promise<void> {
    const ids = await messageIds(`is:anywhere ${query}`);
    if (ids.length === 0) {
      return;
    }
    const response = await page.request.post(`${USER_SOAP_URL}${USER_SOAP_REQUESTS.ItemActionRequest}`, {
      data: {
        Body: {ItemActionRequest: {_jsns: 'urn:zimbraMail', action: {op: 'delete', id: ids.join(',')}}},
        Header: {context: {_jsns: 'urn:zimbra'}},
      },
    });
    await getResponseBody(response);
  }

  async function deleteMailsViaApi(user: string): Promise<void> {
    const mailIds = await getMailIds(user);
    for (const id of mailIds) {
      await itemActionRequest(page, id, user);
    }
  }

  // Deletes for good every message of a folder of the signed-in user, e.g. SENT_FOLDER_ID.
  async function emptyFolder(folderId: string): Promise<void> {
    const response = await page.request.post(`${USER_SOAP_URL}${USER_SOAP_REQUESTS.FolderActionRequest}`, {
      data: {
        Body: {FolderActionRequest: {_jsns: 'urn:zimbraMail', action: {op: 'empty', id: folderId}}},
        Header: {context: {_jsns: 'urn:zimbra'}},
      },
    });
    const body = await getResponseBody(response);
    expect(body.Body?.Fault, `Emptying folder ${folderId} should not return a SOAP Fault`).toBeUndefined();
    expect(response.ok(), `Emptying folder ${folderId} should succeed`).toBe(true);
  }

  return {
    countMessages,
    emptyFolder,
    deleteMessages,
    deleteMailsViaApi,
  };
}
