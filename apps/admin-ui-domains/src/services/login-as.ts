/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { postSoapFetchRequest } from '@zextras/ui-shared';

type LoginAsAction = 'addLoginAs' | 'deleteLoginAs' | 'getLoginAs';

type LoginAsResponse = {
  Body?: {
    response?: {
      content?: string;
    };
  };
};

type LoginAsContent = {
  ok?: boolean;
  response?: {
    success?: boolean;
  };
  error?: {
    code?: string;
    message?: string;
  };
};

async function loginAsRequest(
  action: LoginAsAction,
  accountProperty: 'accountId' | 'email',
  accountIdentifier: string,
): Promise<LoginAsContent> {
  const response = await postSoapFetchRequest<Record<string, string>, LoginAsResponse>(
    '/service/admin/soap/zextras',
    {
      _jsns: 'urn:zimbraAdmin',
      module: 'ZxAdmin',
      action,
      [accountProperty]: accountIdentifier,
    },
    'zextras',
  );
  const content = response.Body?.response?.content;
  if (!content) {
    throw new Error(`Missing ${action} response content`);
  }
  return JSON.parse(content) as LoginAsContent;
}

export async function getLoginAs(accountId: string): Promise<boolean> {
  const result = await loginAsRequest('getLoginAs', 'accountId', accountId);
  if (result.error?.code === 'NO_SUCH_GRANT') {
    return false;
  }
  if (result.ok === false) {
    throw new Error(result.error?.message ?? 'Failed to get Login as user grant');
  }
  return result.response?.success === true;
}

export async function addLoginAs(accountId: string): Promise<void> {
  const result = await loginAsRequest('addLoginAs', 'accountId', accountId);
  if (result.ok === false) {
    throw new Error(result.error?.message ?? 'Failed to add Login as user grant');
  }
}

export async function deleteLoginAs(accountId: string): Promise<void> {
  const result = await loginAsRequest('deleteLoginAs', 'accountId', accountId);
  if (result.ok === false) {
    throw new Error(result.error?.message ?? 'Failed to delete Login as user grant');
  }
}
