/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { postSoapFetchRequest } from '@zextras/ui-shared';

type GetUserLoginAsResponse = {
  Body?: {
    response?: {
      content?: string;
    };
  };
};

type GetUserLoginAsContent = {
  ok?: boolean;
  response?: {
    success?: boolean;
  };
  error?: {
    code?: string;
    message?: string;
  };
};

export const getUserLoginAsQueryKey = ['get-user-login-as'] as const;

export async function getUserLoginAs(): Promise<boolean> {
  const result = await postSoapFetchRequest<Record<string, string>, GetUserLoginAsResponse>(
    '/service/admin/soap/zextras',
    {
      _jsns: 'urn:zimbraAdmin',
      module: 'ZxAdmin',
      action: 'getUserLoginAs',
    },
    'zextras',
  );
  const content = result.Body?.response?.content;
  if (!content) {
    throw new Error('Missing getUserLoginAs response content');
  }

  const parsed = JSON.parse(content) as GetUserLoginAsContent;
  if (parsed.ok === false) {
    throw new Error(parsed.error?.message ?? 'Failed to get user Login as permission');
  }
  return parsed.response?.success === true;
}
