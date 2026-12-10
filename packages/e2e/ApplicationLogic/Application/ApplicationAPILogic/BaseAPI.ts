import {Page, request, expect} from '@playwright/test';
import {BaseTest} from '../../../TestsLogic/BaseTest';

// eslint-disable-next-line no-unused-vars
type ActionRequestTypes = {
  delete: 'delete';
};

export async function ApiLoginMethod(login: string, password: string) {
  const authTokens: string[] = [];
  const baseUrl = BaseTest.baseUrl;
  const apiContext = await request.newContext({baseURL: baseUrl});
  const response = await apiContext.post('/zx/auth/v2/login', {
    data: {
      "auth_method": "password", "user": login, "password": password,
    },
  });
  expect(response.ok(), 'API login request doesn`t bring success response').toBeTruthy();
  const headersArray = response.headersArray();
  const rx = /(ZX_AUTH_TOKEN|ZM_AUTH_TOKEN)=[^;]*/g;
  let token;
  headersArray.forEach((header) => {
    if (header.name == 'set-cookie') {
      token = header.value.match(rx)[0];
      authTokens.push(token.replace('ZX_AUTH_TOKEN=', '').replace('ZM_AUTH_TOKEN=', ''));
    }
  });
  return authTokens;
};

export class BaseAPI {
  readonly page: Page;
  readonly soapServiceUrl = 'service/soap/';
  readonly restServiceUrl = 'zx/team/v22/';
  readonly wscServiceUrl = 'services/chats/';
  readonly graphqlServiceUrl = 'services/files/graphql';

  // Endpoints
  readonly searchRequest = 'SearchRequest';
  readonly itemActionRequest = 'ItemActionRequest';
  readonly tagActionRequest = 'TagActionRequest';
  readonly getInfoRequest = 'GetInfoRequest';
  // Mails
  readonly convActionRequest = 'ConvActionRequest';
  readonly saveDraftRequest = 'SaveDraftRequest';
  readonly sendMsgRequest = 'SendMsgRequest';
  readonly msgActionRequest = 'MsgActionRequest';
  readonly getMsgRequest = 'GetMsgRequest';
  // Calendar
  readonly createAppointmentRequest = 'CreateAppointmentRequest';
  readonly cancelAppointmentRequest = 'CancelAppointmentRequest';
  readonly createTagRequest = 'CreateTagRequest';
  readonly sendInviteReplyRequest = 'SendInviteReplyRequest';
  readonly counterAppointmentRequest = 'CounterAppointmentRequest';
  readonly modifyAppointmentRequest = 'ModifyAppointmentRequest';
  readonly createAppointmentIn5DayRequest = 'CreateAppointmentIn5DayRequest';
  // Chats
  readonly getConversationsRequest = 'getConversations';
  readonly getConversationRequest = 'getConversation';
  readonly createSpaceRequest = 'createSpace';
  readonly createGroupRequest = 'createGroup';
  readonly createChannelRequest = 'createChannel';
  readonly deleteConversationRequest = 'deleteConversation';
  readonly leaveConversationRequest = 'leaveConversation';
  readonly kickFromConversationRequest = 'kickFromConversation';
  readonly clearConversationRequest = 'clearConversation';
  readonly createInstantMeetingRequest = 'createInstantMeeting';
  readonly createMeetingRequest = 'createMeeting';
  // Files
  readonly uploadFileRequest = 'services/files/upload';
  readonly createFoldersInFilesTabRequest = 'services/files/graphql';
  readonly createDocumentRequest = 'services/docs/files/create';
  readonly uploadToRequest = 'services/files/upload-to';
  // Contacts
  readonly contactActionRequest = 'ContactActionRequest';
  readonly createContactRequest = 'CreateContactRequest';
  // Contact Groups
  readonly createContactGroupRequest = 'CreateContactGroupRequest';
  // Users
  readonly getUserDetailsRequest = 'getUserDetails';
  // Folders
  readonly createFolderRequest = 'CreateFolderRequest';
  readonly folderActionRequest = 'FolderActionRequest';
  readonly getFolderRequest = 'GetFolderRequest';
  // Tasks
  readonly taskRequest = 'services/tasks/graphql/';
  // Settings
  readonly addPersonaRequest = 'BatchRequest';
  readonly getPersonaIdsRequest = 'GetInfoRequest';
  readonly deleteAllPersonasRequest = 'BatchRequest';
  readonly getSignaturesRequest = 'GetSignaturesRequest';
  readonly BatchRequest = 'BatchRequest';
  readonly ActionRequestTypes = {
    delete: 'delete',
  };
  // Settings
  readonly deleteWSCConversationRequest = 'd';
  // Chats
  readonly getWSCgrpoupIdsRequest = 'rooms?extraFields=members&extraFields=settings';

  constructor(page: Page) {
    this.page = page;
  };

  async GetResponseBody(response) {
    const text = (await response.body()).toString();
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`Invalid JSON response (${response.status()}): ${text.slice(0, 200)}`);
    }
  };

  async soapPost(endpoint: string, data: object) {
    const url = `${this.soapServiceUrl}${endpoint}`;
    let lastError: Error | undefined;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const response = await this.page.request.post(url, {data, timeout: 30000});
        if (response.ok()) {
          return response;
        }
        lastError = new Error(`SOAP ${endpoint} failed (${response.status()}): ${(await response.text()).slice(0, 200)}`);
      } catch (error) {
        lastError = error as Error;
      }
      if (attempt < 2) {
        await this.page.waitForTimeout(1000 * (attempt + 1));
      }
    }
    throw lastError ?? new Error(`SOAP ${endpoint} failed`);
  }

  async ItemActionRequest(id: string, user: string, action = this.ActionRequestTypes.delete) {
    await this.soapPost(this.itemActionRequest, {
      "Body": {"ItemActionRequest": {"_jsns": "urn:zimbraMail", "action": {"op": action, "id": id}}},
      "Header": {"context": {"_jsns": "urn:zimbra", "account": {"by": "name", "_content": user}}},
    });
  };

  async GetFolders(user: string, view: string) {
    const response = await this.page.request.post(`${this.soapServiceUrl}${this.getFolderRequest}`, {
      headers: {['content-type']: 'application/soap+xml'},
      data: `<?xml version="1.0" encoding="utf-8"?><soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Header><context xmlns="urn:zimbra"><account by="name">${user}</account><format type="js"/></context></soap:Header><soap:Body><BatchRequest xmlns="urn:zimbra" onerror="stop"> <GetFolderRequest xmlns="urn:zimbraMail" visible="1" view="${view}"></GetFolderRequest></BatchRequest></soap:Body></soap:Envelope>`,
    });
    const body = await this.GetResponseBody(response);
    return body.Body.BatchResponse.GetFolderResponse[0].folder[0].folder;
  };
};
