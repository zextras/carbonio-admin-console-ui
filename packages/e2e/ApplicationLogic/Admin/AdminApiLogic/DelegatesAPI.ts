import type {Page} from '@playwright/test';
import {SOAP_REQUESTS, SOAP_URL, getResponseBody} from './BaseAdminAPI';

export type SendRight = 'sendAs' | 'sendOnBehalfOf';

// What a grantee can do on a target account, as the server stores it: the permission of its
// grant on the root folder (`rwidx`, `r`, …) and its send rights.
export type DelegateGrants = {
  folderPerm: string | undefined;
  sendRights: Array<SendRight>;
};

const SEND_RIGHTS: Array<SendRight> = ['sendAs', 'sendOnBehalfOf'];
const ROOT_FOLDER_ID = '1';

type FolderGrant = {zid: string; d?: string; perm: string};
type AccountGrant = {grantee: Array<{name: string}>; right: Array<{_content: string}>};

export function delegatesApi(page: Page) {
  function context(targetAccount: string) {
    return {
      _jsns: 'urn:zimbra',
      account: {by: 'name', _content: targetAccount},
      userAgent: {name: 'CarbonioWebClient - Chrome 148.0.0.0 (Windows)', version: ''},
    };
  }

  async function soap(request: string, body: Record<string, unknown>, targetAccount: string) {
    const response = await page.request.post(`${SOAP_URL}${request}`, {
      data: {Body: {[request]: body}, Header: {context: context(targetAccount)}},
    });
    return getResponseBody(response);
  }

  function folderGrant(granteeAccount: string, perm: string) {
    return {
      _jsns: 'urn:zimbraMail',
      action: {op: 'grant', id: ROOT_FOLDER_ID, grant: {perm, gt: 'usr', d: granteeAccount}},
    };
  }

  function adminRight(targetAccount: string, granteeAccount: string, right: SendRight) {
    return {
      _jsns: 'urn:zimbraAdmin',
      target: {type: 'account', by: 'name', _content: targetAccount},
      grantee: {type: 'usr', by: 'name', _content: granteeAccount},
      right: {_content: right},
    };
  }

  async function setDelegateReadAndSendAs(targetAccount: string, granteeAccount: string) {
    await setDelegate(targetAccount, granteeAccount, {folderPerm: 'rwidxa', sendRights: ['sendAs']});
  }

  // Gives the grantee the folder permission and send rights given, as the console's add does.
  async function setDelegate(targetAccount: string, granteeAccount: string, grants: DelegateGrants) {
    await soap(
      SOAP_REQUESTS.BatchRequest,
      {
        _jsns: 'urn:zimbra',
        FolderActionRequest: grants.folderPerm ? [folderGrant(granteeAccount, grants.folderPerm)] : [],
        GrantRightRequest: grants.sendRights.map((right) => adminRight(targetAccount, granteeAccount, right)),
      },
      targetAccount,
    );
  }

  async function rootFolderGrants(targetAccount: string): Promise<Array<FolderGrant>> {
    const body = await soap(
      'GetFolderRequest',
      {_jsns: 'urn:zimbraMail', folder: {l: ROOT_FOLDER_ID}, depth: 0},
      targetAccount,
    );
    return body.Body.GetFolderResponse.folder?.[0]?.acl?.grant ?? [];
  }

  async function accountGrants(targetAccount: string): Promise<Array<AccountGrant>> {
    const body = await soap(
      'GetGrantsRequest',
      {_jsns: 'urn:zimbraAdmin', target: {type: 'account', by: 'name', _content: targetAccount}},
      targetAccount,
    );
    return body.Body.GetGrantsResponse.grant ?? [];
  }

  // The grants the server holds for the grantee on the target account.
  async function getDelegateGrants(targetAccount: string, granteeAccount: string): Promise<DelegateGrants> {
    const [folder, rights] = await Promise.all([rootFolderGrants(targetAccount), accountGrants(targetAccount)]);
    return {
      folderPerm: folder.find((grant) => grant.d === granteeAccount)?.perm,
      sendRights: SEND_RIGHTS.filter((right) =>
        rights.some((grant) => grant.grantee[0].name === granteeAccount && grant.right[0]._content === right),
      ),
    };
  }

  // Revokes every root folder grant and send right the grantees hold on the target account. Only
  // grants that exist are revoked: a revoke of a missing right is a fault of the batch.
  async function clearDelegates(targetAccount: string, granteeAccounts: Array<string>) {
    const [folder, rights] = await Promise.all([rootFolderGrants(targetAccount), accountGrants(targetAccount)]);
    const folderRevokes = folder
      .filter((grant) => grant.d !== undefined && granteeAccounts.includes(grant.d))
      .map((grant) => ({_jsns: 'urn:zimbraMail', action: {op: '!grant', id: ROOT_FOLDER_ID, zid: grant.zid}}));
    const rightRevokes = rights
      .filter((grant) => granteeAccounts.includes(grant.grantee[0].name))
      .filter((grant) => SEND_RIGHTS.includes(grant.right[0]._content as SendRight))
      .map((grant) => adminRight(targetAccount, grant.grantee[0].name, grant.right[0]._content as SendRight));
    if (folderRevokes.length === 0 && rightRevokes.length === 0) {
      return;
    }
    await soap(
      SOAP_REQUESTS.BatchRequest,
      {_jsns: 'urn:zimbra', FolderActionRequest: folderRevokes, RevokeRightRequest: rightRevokes},
      targetAccount,
    );
  }

  async function clearDelegateRights(targetAccount: string, granteeAccount: string) {
    await clearDelegates(targetAccount, [granteeAccount]);
  }

  return {
    setDelegate,
    setDelegateReadAndSendAs,
    getDelegateGrants,
    clearDelegates,
    clearDelegateRights,
  };
}
