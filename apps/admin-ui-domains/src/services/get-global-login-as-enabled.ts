/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { postSoapFetchRequest } from '@zextras/ui-shared';

import {
  ENABLE_LOGIN_AS,
  GET,
  ZIMBRA_ADMIN_URN,
  ZX_CONFIG,
  ZX_CONFIG_GLOBAL_ACTION,
} from '../constants';

type GlobalAttributeValue = {
  attribute?: string;
  value?: boolean;
  inheritedValue?: boolean;
};

type GlobalConfigResponse = {
  values?: Array<GlobalAttributeValue>;
};

type GlobalLoginAsSoapResponse = {
  Body?: {
    response?: {
      content?: string;
    };
    Fault?: {
      Reason?: {
        Text?: string;
      };
    };
  };
};

type GlobalLoginAsContent = {
  response?: GlobalConfigResponse;
};

export const globalLoginAsEnabledQueryKey = ['global-login-as-enabled'] as const;

export function parseGlobalLoginAsEnabled(response: GlobalLoginAsSoapResponse): boolean {
  const content = response?.Body?.response?.content;
  if (!content) {
    return true;
  }
  const parsed = JSON.parse(content) as GlobalLoginAsContent;
  const values = parsed.response?.values;
  const entry = Array.isArray(values)
    ? values.find((item) => item.attribute === ENABLE_LOGIN_AS) ?? values[0]
    : undefined;

  if (!entry) {
    return true;
  }
  if (entry.value === false || entry.inheritedValue === false) {
    return false;
  }
  return true;
}

export async function getGlobalLoginAsEnabled(): Promise<boolean> {
  const response = await postSoapFetchRequest<Record<string, unknown>, GlobalLoginAsSoapResponse>(
    '/service/admin/soap/zextras',
    {
      _jsns: ZIMBRA_ADMIN_URN,
      module: ZX_CONFIG,
      action: ZX_CONFIG_GLOBAL_ACTION,
      command: GET,
      attribute: ENABLE_LOGIN_AS,
    },
    'zextras',
  );
  if (response?.Body?.Fault) {
    throw new Error(response.Body.Fault.Reason?.Text ?? 'get enableLoginAs failed');
  }
  return parseGlobalLoginAsEnabled(response);
}
