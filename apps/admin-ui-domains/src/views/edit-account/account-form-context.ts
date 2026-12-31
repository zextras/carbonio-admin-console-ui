/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { AnyFormApi } from '@tanstack/react-form';
import type { QuotaNotificationConfig, QuotaNotificationDraft } from '@zextras/ui-shared';
import { isEqual } from 'lodash-es';
import { createContext, useContext } from 'react';

import type { ComputedLimit } from '../../services/account-quota';
import type { AccountKind } from './account-kind';
import type { QuotaNotificationView } from './use-account-quota-notification';

export type AccountFormValues = {
  [key: string]: any;
  name?: string;
  uid?: string;
  domainName?: string;
  password?: string;
  repeatPassword?: string;
  deleteAdministrationRights?: Array<any>;
  totalComputedQuotaLimit?: ComputedLimit;
  quotaNotification?: QuotaNotificationDraft;
};

export type AccountQuotaNotificationContext = {
  view: QuotaNotificationView;
  setView: React.Dispatch<React.SetStateAction<QuotaNotificationView>>;
  config: QuotaNotificationConfig | undefined;
};

export type AccountFormContextValue = {
  form: AnyFormApi;
  account: { id: string; name: string; [key: string]: any };
  kind: AccountKind;
  sectionsRef: React.RefObject<HTMLDivElement | null>;
  resetToSaved: () => void;
  isSaving: boolean;
  savedValues: AccountFormValues;
  domainQuotaLimit?: number;
  cosDetail: Record<string, any>;
  accSpecificDetail: Record<string, any>;
  signatureList: Array<any>;
  directMemberList: Array<any>;
  inDirectMemberList: Array<any>;
  otpList: Array<any>;
  credentialList: Array<any>;
  identitiesList: Array<any>;
  deligateDetail: Record<string, any>;
  setDeligateDetail: React.Dispatch<React.SetStateAction<Record<string, any>>>;
  sessions: Array<any>;
  refetchGrants: () => void;
  allowedDeletePassword: boolean;
  quotaNotification: AccountQuotaNotificationContext;
};

export const AccountFormContext = createContext<AccountFormContextValue | null>(null);

export function useAccountForm(): AccountFormContextValue {
  const ctx = useContext(AccountFormContext);
  if (!ctx) {
    throw new Error('useAccountForm must be used within an AccountFormContext provider');
  }
  return ctx;
}

export function computeToggledValue<T>(prev: unknown, saved: unknown, on: T, off: T): unknown {
  const next = prev === on ? off : on;
  const backToSaved = (next === on) === (saved === on);
  return backToSaved ? saved : next;
}

export function useToggleAccountValue(): (
  key: string,
  on?: string | boolean,
  off?: string | boolean,
) => void {
  const { form, savedValues } = useAccountForm();
  return (key, on = 'TRUE', off = 'FALSE'): void => {
    const prev = (form.state.values as Record<string, unknown>)[key];
    const next = computeToggledValue(prev, (savedValues as Record<string, unknown>)[key], on, off);
    if (!isEqual(prev, next)) {
      form.setFieldValue(key, next);
    }
  };
}

export function useSetAccountValues(): (update: any) => void {
  const { form } = useAccountForm();
  return (update: any): void => {
    const prev = form.state.values as Record<string, any>;
    const next = typeof update === 'function' ? update(prev) : update;
    Object.keys(next ?? {}).forEach((key) => {
      if (!isEqual(prev?.[key], next[key])) {
        form.setFieldValue(key, next[key]);
      }
    });
  };
}
