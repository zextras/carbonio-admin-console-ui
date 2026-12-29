/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useForm } from '@tanstack/react-form';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  flushCache,
  setCoreAttributes,
  useIsAdvanced,
  useQuotaNotificationConfig,
  useQuotaNotificationState,
  useSnackbar,
  useUserAccount,
  useUserSettings,
} from '@zextras/ui-shared';
import { isEqual, reduce, remove } from 'lodash-es';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  ABQ_MODE,
  BACKUP_ENABLED,
  BACKUP_SELF_UNDELETE_ALLOWED,
  CHANGE_DISPLAY_NAME_BOOLEAN,
  CHANGE_NAME_BOOLEAN,
  DEFAULT_COS_BOOLEAN,
  DOMAIN_NAME,
  IS_DEFAULT_USER_NAME,
  TOTAL_COMPUTED_QUOTA_LIMIT,
  TOTAL_QUOTA_SOURCE,
  TOTAL_QUOTA_STATUS,
  TOTAL_QUOTA_USED,
  TOTAL_QUOTA_USED_BY_MODULE,
  TRUE,
} from '../../constants';
import { type GetAccountQuotaResponse } from '../../services/account-quota';
import { checkRightRequest } from '../../services/check-right';
import { domainQueryKeys } from '../../services/domain-query-keys';
import {
  type AccountCoreAttributes,
  useAccountCoreAttributes,
} from '../../services/use-account-core-attributes';
import {
  type FlattenedAccount,
  useAccountDetail,
  useAccountSpecificDetail,
} from '../../services/use-account-detail';
import { useAccountGrants } from '../../services/use-account-grants';
import { useAccountMembership } from '../../services/use-account-membership';
import { useAccountQuota } from '../../services/use-account-quota';
import { useAddAccountAlias } from '../../services/use-add-account-alias';
import {
  useModifyCalResourceAttributes,
  useRenameCalResourceAccount,
} from '../../services/use-cal-resource-account-mutations';
import { useCosDetail } from '../../services/use-cos-detail';
import { useDeleteAccountAlias } from '../../services/use-delete-account-alias';
import { getLoginAs, loginAsQueryKey, useLoginAsMutation } from '../../services/use-login-as';
import { useModifyAccountAttributes } from '../../services/use-modify-account-attributes';
import { useCredentialList, useOtpList } from '../../services/use-otp-credential-list';
import { useRemoveDistributionListMember } from '../../services/use-remove-distribution-list-member';
import { useRenameAccount } from '../../services/use-rename-account';
import { useSetAccountQuota } from '../../services/use-set-account-quota';
import { useSetPassword } from '../../services/use-set-password';
import { useSignatures } from '../../services/use-signatures';
import { useUserSessions } from '../../services/use-user-sessions';
import { type AccountFormContextValue, type AccountFormValues } from './account-form-context';
import type { AccountKind } from './account-kind';
import type { QuotaNotificationHandle } from './general-section/quota-notification/account-quota-notification';
import { invalidateAccountFormQueries } from './invalidate-account-form-queries';
import { saveAliases } from './save/save-aliases';
import {
  saveAdministrationRights,
  saveCoreAttributes,
  saveLoginAs,
  saveRemainingAttributes,
} from './save/save-general';
import { savePassword } from './save/save-password';
import { saveQuota } from './save/save-quota';
import {
  getQuotaNotificationForbiddenLabel,
  saveQuotaNotification,
} from './save/save-quota-notification';
import { saveRename } from './save/save-rename';
import type { SaveContext, SaveDeps } from './save/types';
import { isInvalidRecoveryEmail } from './security-section/is-invalid-recovery-email';

export function buildAccountFormValues(detail: FlattenedAccount | undefined): AccountFormValues {
  if (!detail) {
    return {};
  }
  return {
    ...detail,
    uid: detail.name?.split('@')[0] ?? '',
    domainName: detail.name?.split('@')[1] ?? '',
    deleteAdministrationRights: [],
    totalComputedQuotaLimit: undefined,
  };
}

export function splitMembership(dl: Array<any> = []): {
  direct: Array<any>;
  inDirect: Array<any>;
} {
  const direct: Array<any> = [];
  const inDirect: Array<any> = [];
  dl.forEach((ele) => {
    if (ele?.via) {
      inDirect.push({ label: ele?.name, closable: false, disabled: true });
    } else {
      direct.push({ label: ele?.name, closable: false, disabled: true });
    }
  });
  return { direct, inDirect };
}

type SuccessfulAccountQuota = Extract<GetAccountQuotaResponse, { type: 'success' }>;

function buildQuotaValues(quota: SuccessfulAccountQuota): Record<string, unknown> {
  return {
    [TOTAL_COMPUTED_QUOTA_LIMIT]: quota.totalComputedLimit,
    [TOTAL_QUOTA_USED]: quota.totalUsed,
    [TOTAL_QUOTA_USED_BY_MODULE]: quota.usedByModules,
    [TOTAL_QUOTA_SOURCE]: quota.totalLimitSource,
    [TOTAL_QUOTA_STATUS]: quota.totalStatus,
  };
}

function buildCoreAttrValues(coreAttrs: AccountCoreAttributes): Record<string, unknown> {
  return {
    [ABQ_MODE]: coreAttrs.abqMode,
    [BACKUP_ENABLED]: coreAttrs.backupEnabled,
    [BACKUP_SELF_UNDELETE_ALLOWED]: coreAttrs.backupSelfUndeleteAllowed,
  };
}

export function buildSyncedAccountFormValues(
  detail: FlattenedAccount,
  quota?: SuccessfulAccountQuota,
  coreAttrs?: AccountCoreAttributes,
  loginAs?: boolean,
): AccountFormValues {
  return {
    ...buildAccountFormValues(detail),
    ...(quota ? buildQuotaValues(quota) : {}),
    ...(coreAttrs ? buildCoreAttrValues(coreAttrs) : {}),
    ...(loginAs === undefined ? {} : { loginAs }),
  };
}

type SavedValuesBaseline = {
  detail: FlattenedAccount | undefined;
  quota: SuccessfulAccountQuota | undefined;
  coreAttrs: AccountCoreAttributes | undefined;
  loginAs: boolean | undefined;
  values: AccountFormValues;
};

type BaselineSyncInputs = {
  formUntouched: boolean;
  accountDetailData: FlattenedAccount | undefined;
  accountQuota: SuccessfulAccountQuota | undefined;
  accountCoreAttributes: AccountCoreAttributes | undefined;
  loginAs: boolean | undefined;
  baseline: SavedValuesBaseline | null;
};

function computeNextBaseline({
  formUntouched,
  accountDetailData,
  accountQuota,
  accountCoreAttributes,
  loginAs,
  baseline,
}: BaselineSyncInputs): SavedValuesBaseline | null {
  if (!formUntouched) {
    return null;
  }
  if (accountDetailData !== undefined && accountDetailData !== baseline?.detail) {
    return {
      detail: accountDetailData,
      quota: accountQuota,
      coreAttrs: accountCoreAttributes,
      loginAs,
      values: buildSyncedAccountFormValues(
        accountDetailData,
        accountQuota,
        accountCoreAttributes,
        loginAs,
      ),
    };
  }
  if (accountQuota !== undefined && accountQuota !== baseline?.quota) {
    return {
      detail: baseline?.detail,
      quota: accountQuota,
      coreAttrs: baseline?.coreAttrs,
      loginAs: baseline?.loginAs,
      values: { ...baseline?.values, ...buildQuotaValues(accountQuota) },
    };
  }
  if (accountCoreAttributes !== undefined && accountCoreAttributes !== baseline?.coreAttrs) {
    return {
      detail: baseline?.detail,
      quota: baseline?.quota,
      coreAttrs: accountCoreAttributes,
      loginAs: baseline?.loginAs,
      values: { ...baseline?.values, ...buildCoreAttrValues(accountCoreAttributes) },
    };
  }
  if (loginAs !== undefined && loginAs !== baseline?.loginAs) {
    return {
      detail: baseline?.detail,
      quota: baseline?.quota,
      coreAttrs: baseline?.coreAttrs,
      loginAs,
      values: { ...baseline?.values, loginAs },
    };
  }
  return null;
}

type AccountFormProviderParams = {
  account: { id: string; name: string; [key: string]: any };
  onSaved: () => void;
  onDomainRenamed: () => void;
  /** A resource is saved through the calendar-resource calls and skips account-only data. */
  kind?: AccountKind;
};

export function useAccountFormProvider({
  account,
  onSaved,
  onDomainRenamed,
  kind = 'account',
}: AccountFormProviderParams): AccountFormContextValue {
  const { t } = useTranslation();
  const createSnackbar = useSnackbar();
  const queryClient = useQueryClient();
  const isAdvanced = useIsAdvanced();
  const userSetting = useUserSettings();
  const currentUser = useUserAccount();
  const [isSaving, setIsSaving] = useState(false);
  const [deligateDetail, setDeligateDetail] = useState<Record<string, any>>({});
  const isResource = kind === 'resource';
  // Account-only data (user preferences, security, quota, sessions) is not shown for resources.
  const accountOnlyId = isResource ? undefined : account.id;
  const accountOnlyName = isResource ? undefined : account.name;

  const { data: accountDetailData } = useAccountDetail(account.id);
  const { data: accSpecificDetail = {} } = useAccountSpecificDetail(account.id);
  const { data: cosDetail = {} } = useCosDetail(accountDetailData?.zimbraCOSId);
  const { data: signatureList = [] } = useSignatures(accountOnlyId);
  const { data: membershipDl = [] } = useAccountMembership(account.id);
  const { data: sessions = [] } = useUserSessions(accountOnlyName);
  const { data: otps } = useOtpList(accountOnlyName);
  const { data: credentials } = useCredentialList(accountOnlyName);
  const { data: grants, refetch: refetchGrants } = useAccountGrants(account);
  const { data: accountQuota } = useAccountQuota(isAdvanced ? accountOnlyId : undefined);
  const { data: accountCoreAttributes } = useAccountCoreAttributes(
    isAdvanced ? account.id : undefined,
  );
  const { data: quotaNotificationConfig } = useQuotaNotificationConfig(
    'accounts',
    account.id,
    isAdvanced && !isResource,
  );
  const quotaNotification = useQuotaNotificationState({
    target: 'accounts',
    id: account.id,
    config: quotaNotificationConfig,
  });
  const quotaNotificationRef = useRef<QuotaNotificationHandle>(null);
  const { data: loginAs } = useQuery({
    queryKey: loginAsQueryKey(account.id),
    queryFn: () => getLoginAs(account.id),
    enabled: isAdvanced,
  });
  const membership = splitMembership(membershipDl);

  const [baseline, setBaseline] = useState<SavedValuesBaseline | null>(null);
  const isGlobalAdmin = userSetting?.attrs?.zimbraIsAdminAccount === TRUE;

  const errorSnackbar = (label: string): void => {
    createSnackbar({
      severity: 'error',
      label,
    });
  };

  const successSnackbar = (label: string): void => {
    createSnackbar({
      severity: 'success',
      label,
    });
  };

  const notifySaveError = (error?: { message?: string }): void => {
    errorSnackbar(
      error?.message ||
        t('label.something_wrong_error_msg', 'Something went wrong. Please try again.'),
    );
  };

  const renameAccount = useRenameAccount();
  const renameCalResource = useRenameCalResourceAccount();
  const modifyAccountAttributes = useModifyAccountAttributes();
  const modifyCalResourceAttributes = useModifyCalResourceAttributes();

  const saveDeps: SaveDeps = {
    setPassword: useSetPassword(),
    renameAccount: isResource ? renameCalResource : renameAccount,
    addAlias: useAddAccountAlias(),
    deleteAlias: useDeleteAccountAlias(),
    setAccountQuota: useSetAccountQuota(),
    modifyAccountAttributes: isResource ? modifyCalResourceAttributes : modifyAccountAttributes,
    removeDistributionListMember: useRemoveDistributionListMember(account.id),
    setCoreAttributes,
    quotaNotification,
    setLoginAs: useLoginAsMutation(account.id, currentUser?.id === account.id),
  };

  const form = useForm({
    defaultValues: baseline?.values ?? {
      ...buildAccountFormValues(accountDetailData),
      ...(accountCoreAttributes ? buildCoreAttrValues(accountCoreAttributes) : {}),
    },
    onSubmit: async ({ value }) => {
      // Nothing is saved, not even the other fields, while the message is invalid.
      const invalidQuotaNotificationField = quotaNotification.validate();
      if (invalidQuotaNotificationField) {
        quotaNotificationRef.current?.focusField(invalidQuotaNotificationField);
        return;
      }

      const values = { ...value } as Record<string, any>;
      const saved = (baseline?.values ?? {}) as Record<string, any>;

      // Checked before any request. An invalid address already stored does not block other changes.
      const recoveryEmail = values.zimbraPrefPasswordRecoveryAddress;
      if (
        recoveryEmail !== saved.zimbraPrefPasswordRecoveryAddress &&
        isInvalidRecoveryEmail(recoveryEmail)
      ) {
        errorSnackbar(
          t(
            'account_details.invalid_recovery_email',
            'The user recovery email is not a valid email address',
          ),
        );
        return;
      }

      const saveCtx: SaveContext = {
        t,
        successSnackbar,
        errorSnackbar,
        notifySaveError,
        flushAccountCache: (): Promise<void> => {
          if (isGlobalAdmin) {
            return flushCache('account', 'id', saved.zimbraId);
          }
          return Promise.resolve();
        },
        onSaved,
        isAdvanced,
        focusQuotaNotificationField: (field): void => {
          quotaNotificationRef.current?.focusField(field);
        },
      };

      const finalize = (): void => {
        form.reset(values as AccountFormValues, { keepDefaultValues: true });
        setBaseline({
          detail: accountDetailData,
          quota: accountQuota,
          coreAttrs: accountCoreAttributes,
          loginAs: values.loginAs,
          values: values as AccountFormValues,
        });
        onSaved();
        invalidateAccountFormQueries(queryClient, account.id);
      };

      setIsSaving(true);
      try {
        const modifiedKeys: string[] = reduce(
          values,
          (result: string[], val, key) => (isEqual(val, saved[key]) ? result : [...result, key]),
          [],
        );

        saveAdministrationRights(values, modifiedKeys, saveDeps, saveCtx);

        remove(modifiedKeys, (ele) => ele === CHANGE_NAME_BOOLEAN);
        remove(modifiedKeys, (ele) => ele === CHANGE_DISPLAY_NAME_BOOLEAN);
        remove(modifiedKeys, (ele) => ele === IS_DEFAULT_USER_NAME);
        remove(modifiedKeys, (ele) => ele === DEFAULT_COS_BOOLEAN);

        // before the steps below take their keys out: what else, besides the notification, changed
        const hadOtherChanges = modifiedKeys.length > 0;
        const isDomainRename = modifiedKeys.includes(DOMAIN_NAME);

        if (!isResource && !values.sn?.trim()) {
          errorSnackbar(t('label.surname_required', 'Surname is required'));
          return;
        }

        const passwordChange = await savePassword(values, saved, modifiedKeys, saveDeps, saveCtx);
        if (passwordChange === 'invalid') {
          return;
        }

        try {
          await saveRename(values, saved, modifiedKeys, saveDeps, saveCtx);
          await saveCoreAttributes(values, modifiedKeys, saveDeps, saveCtx);
          await saveLoginAs(values, modifiedKeys, saveDeps, saveCtx);
          saveAliases(values, saved, modifiedKeys, saveDeps, saveCtx);
          await saveQuota(values, modifiedKeys, saveDeps, saveCtx);
          const notificationOutcome = await saveQuotaNotification(saveDeps, saveCtx);
          const remainingResult = await saveRemainingAttributes(
            values,
            saved,
            modifiedKeys,
            passwordChange === 'changed',
            saveDeps,
            saveCtx,
            finalize,
          );
          const isSaved = remainingResult !== 'failed' && notificationOutcome !== 'forbidden';
          if (remainingResult === 'success' && notificationOutcome === 'forbidden') {
            // instead of the success snackbar: the form must not say everything was saved
            errorSnackbar(getQuotaNotificationForbiddenLabel(t, hadOtherChanges));
          } else if (remainingResult === 'success') {
            successSnackbar(
              t(
                'label.the_last_changes_has_been_saved_successfully',
                'Changes have been saved successfully',
              ),
            );
          }
          // The account left this domain: close only once the awaited steps are saved, so a failed
          // one keeps the editor open with what is left to save. Alias changes are not awaited.
          if (isDomainRename && isSaved) {
            onDomainRenamed();
          }
        } catch {
          // Step helpers already surfaced the error snackbar.
        }
      } finally {
        setIsSaving(false);
      }
    },
  });

  const formUntouched = !form.state.isTouched;
  const nextBaseline = computeNextBaseline({
    formUntouched,
    accountDetailData,
    accountQuota,
    accountCoreAttributes,
    loginAs,
    baseline,
  });
  if (nextBaseline !== null) {
    setBaseline(nextBaseline);
  }

  useEffect(() => {
    if (!accountDetailData) {
      return;
    }
    if (form.state.isTouched) {
      return;
    }
    form.reset(
      buildSyncedAccountFormValues(accountDetailData, accountQuota, accountCoreAttributes, loginAs),
      { keepDefaultValues: false },
    );
  }, [accountDetailData, accountQuota, accountCoreAttributes, loginAs, isAdvanced, form]);

  const { data: deletePasswordRight } = useQuery({
    queryKey: domainQueryKeys.checkRight(
      account.name,
      currentUser?.name ?? '',
      'set.account.userPassword',
    ),
    queryFn: () =>
      checkRightRequest(account.name, currentUser?.name ?? '', 'set.account.userPassword'),
  });
  const allowedDeletePassword = !!deletePasswordRight?.allow;

  const resetToSaved = (): void => {
    form.reset(baseline?.values ?? {}, { keepDefaultValues: true });
    quotaNotification.reset();
  };

  const contextValue: AccountFormContextValue = {
    form,
    account,
    kind,
    resetToSaved,
    isSaving,
    savedValues: baseline?.values ?? {},
    cosDetail,
    accSpecificDetail,
    signatureList,
    directMemberList: membership.direct,
    inDirectMemberList: membership.inDirect,
    otpList: otps ?? [],
    credentialList: credentials ?? [],
    identitiesList: grants?.identitiesList ?? [],
    deligateDetail,
    setDeligateDetail,
    sessions,
    refetchGrants: (): void => {
      void refetchGrants();
    },
    allowedDeletePassword,
    quotaNotification: {
      state: quotaNotification,
      config: quotaNotificationConfig,
      ref: quotaNotificationRef,
    },
  };

  return contextValue;
}
