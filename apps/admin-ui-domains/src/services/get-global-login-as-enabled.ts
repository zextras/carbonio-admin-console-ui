/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { postSoapFetchRequest } from '@zextras/ui-shared';

import {
  GET,
  LOGIN_AS_USER_DISABLED,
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

const LOGIN_AS_USER_DISABLED_DEFAULT = true;

function parseLoginAsUserDisabled(response: GlobalLoginAsSoapResponse): boolean {
  const content = response?.Body?.response?.content;
  if (!content) {
    return LOGIN_AS_USER_DISABLED_DEFAULT;
  }
  const parsed = JSON.parse(content) as GlobalLoginAsContent;
  const values = parsed.response?.values;
  const entry = Array.isArray(values)
    ? values.find((item) => item.attribute === LOGIN_AS_USER_DISABLED) ?? values[0]
    : undefined;

  return entry?.value ?? entry?.inheritedValue ?? LOGIN_AS_USER_DISABLED_DEFAULT;
}

export function parseGlobalLoginAsEnabled(response: GlobalLoginAsSoapResponse): boolean {
  return !parseLoginAsUserDisabled(response);
}

export async function getGlobalLoginAsEnabled(): Promise<boolean> {
  const response = await postSoapFetchRequest<Record<string, unknown>, GlobalLoginAsSoapResponse>(
    '/service/admin/soap/zextras',
    {
      _jsns: ZIMBRA_ADMIN_URN,
      module: ZX_CONFIG,
      action: ZX_CONFIG_GLOBAL_ACTION,
      command: GET,
      attribute: LOGIN_AS_USER_DISABLED,
    },
    'zextras',
  );
  if (response?.Body?.Fault) {
    throw new Error(response.Body.Fault.Reason?.Text ?? 'get loginAsUserDisabled failed');
  }
  return parseGlobalLoginAsEnabled(response);
}
