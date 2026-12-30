/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useForm } from '@tanstack/react-form';
import { type ReactElement, useRef, useState } from 'react';

import { AccountFormContext, type AccountFormContextValue } from '../account-form-context';
import { buildAccountFormSchema } from '../account-form-schema';
import { INITIAL_QUOTA_NOTIFICATION_VIEW } from '../use-account-quota-notification';

type AccountFormTestProviderProps = {
  values: Record<string, any>;
  contextOverrides?: Partial<AccountFormContextValue>;
  children: ReactElement;
};

/**
 * Browser-test harness that provides the AccountFormContext backed by a real
 * TanStack form instance, so sections can be rendered in isolation.
 */
export const AccountFormTestProvider = ({
  values,
  contextOverrides,
  children,
}: AccountFormTestProviderProps) => {
  const form = useForm({
    defaultValues: values,
    validators: {
      onChange: buildAccountFormSchema({
        saved: values,
        kind: contextOverrides?.kind ?? 'account',
        domainQuotaLimit: contextOverrides?.domainQuotaLimit,
      }),
    },
    onSubmit: async () => {},
  });
  const [deligateDetail, setDeligateDetail] = useState<Record<string, any>>({});
  const [quotaNotificationView, setQuotaNotificationView] = useState(
    INITIAL_QUOTA_NOTIFICATION_VIEW,
  );
  const quotaNotificationRef = useRef(null);
  const contextValue: AccountFormContextValue = {
    form,
    account: { id: values?.zimbraId ?? 'mock-zimbra-id', name: values?.name ?? '' },
    kind: 'account',
    resetToSaved: () => {
      form.reset(values, { keepDefaultValues: true });
    },
    isSaving: false,
    savedValues: values,
    cosDetail: {},
    accSpecificDetail: {},
    signatureList: [],
    directMemberList: [],
    inDirectMemberList: [],
    otpList: [],
    credentialList: [],
    identitiesList: [],
    deligateDetail,
    setDeligateDetail,
    sessions: [],
    refetchGrants: () => {},
    allowedDeletePassword: false,
    quotaNotification: {
      view: quotaNotificationView,
      setView: setQuotaNotificationView,
      config: undefined,
      ref: quotaNotificationRef,
    },
  };
  return (
    <AccountFormContext.Provider value={{ ...contextValue, ...contextOverrides }}>
      {children}
    </AccountFormContext.Provider>
  );
};
