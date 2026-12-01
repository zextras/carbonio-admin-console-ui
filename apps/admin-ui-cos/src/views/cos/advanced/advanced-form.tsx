/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useForm } from '@tanstack/react-form';
import { useQueryClient } from '@tanstack/react-query';
import { useSelector } from '@tanstack/react-store';
import { Container, FormPageLayout, useSnackbar } from '@zextras/ui-components';
import {
  type GetCoreAttributesResponse,
  type QuotaNotificationSaveResult,
  setCoreAttributes,
  useCosQuota,
  useQuotaNotificationConfig,
  useQuotaNotificationState,
} from '@zextras/ui-shared';
import type { TFunction } from 'i18next';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { AccountType } from '../../../../types/account';
import { TimeItems } from '../../../../types/general';
import {
  BACKUP_ENABLED,
  BACKUP_SELF_UNDELETE_ALLOWED,
  COS,
  ZIMBRA_ADMIN_URN,
} from '../../../constants';
import { cosQueryKeys } from '../../../services/cos-query-keys';
import { ModifyCosBody } from '../../../services/modify-cos-service';
import { useModifyCos } from '../../../services/use-modify-cos';
import { useCosQuotaState } from './hooks/use-cos-quota-state';
import {
  CosQuotaNotification,
  type QuotaNotificationHandle,
} from './quota-notification/cos-quota-notification';
import { cosAdvancedSchema } from './schema';
import { COSEmailRetentionPolicy } from './sections/email-retention-policy';
import { COSFailedLoginPolicy } from './sections/failed-login-policy';
import { COSForwarding } from './sections/forwarding';
import { COSGeneralOptions } from './sections/general-options';
import { COSPassword } from './sections/password';
import { COSQuotas } from './sections/quotas';
import { COSTimeoutPolicy } from './sections/timeout-policy';
import { CosAdvancedFormValues } from './types';

const COS_ADVANCED_FIELD_DEFAULTS: Array<[keyof AccountType, string]> = [
  ['zimbraMailForwardingAddressMaxLength', ''],
  ['zimbraMailForwardingAddressMaxNumAddrs', ''],
  ['zimbraContactMaxNumEntries', ''],
  ['zimbraPasswordLocked', 'FALSE'],
  ['zimbraPasswordMinLength', ''],
  ['zimbraPasswordMaxLength', ''],
  ['zimbraPasswordMinUpperCaseChars', ''],
  ['zimbraPasswordMinLowerCaseChars', ''],
  ['zimbraPasswordMinPunctuationChars', ''],
  ['zimbraPasswordMinNumericChars', ''],
  ['zimbraPasswordMinDigitsOrPuncs', ''],
  ['zimbraPasswordMinAge', ''],
  ['zimbraPasswordMaxAge', ''],
  ['zimbraPasswordEnforceHistory', ''],
  ['zimbraPasswordBlockCommonEnabled', 'FALSE'],
  ['zimbraPasswordLockoutEnabled', 'FALSE'],
  ['zimbraPasswordLockoutMaxFailures', ''],
  ['zimbraPasswordLockoutDuration', ''],
  ['zimbraPasswordLockoutFailureLifetime', ''],
  ['zimbraAdminAuthTokenLifetime', ''],
  ['zimbraAuthTokenLifetime', ''],
  ['zimbraMailIdleSessionTimeout', ''],
  ['zimbraMailMessageLifetime', ''],
  ['zimbraMailTrashLifetime', ''],
  ['zimbraMailSpamLifetime', ''],
  ['zimbraFreebusyExchangeUserOrg', ''],
];

const ADVANCED_FIELD_KEYS = new Set(COS_ADVANCED_FIELD_DEFAULTS.map(([key]) => key));

const BACKUP_FIELD_KEYS: ReadonlySet<string> = new Set([
  BACKUP_ENABLED,
  BACKUP_SELF_UNDELETE_ALLOWED,
]);

function saveBackupAttributes(
  value: CosAdvancedFormValues,
  cosName: string | undefined,
): Promise<unknown> {
  const backupAttributes: Record<string, unknown> = {
    [BACKUP_ENABLED]: {
      value: value.backupEnabled,
      objectName: cosName,
      configType: COS,
    },
    [BACKUP_SELF_UNDELETE_ALLOWED]: {
      value: value.backupSelfUndeleteAllowed,
      objectName: cosName,
      configType: COS,
    },
  };
  return setCoreAttributes(backupAttributes);
}

function getNotificationSaveErrorLabel(t: TFunction, result: QuotaNotificationSaveResult): string {
  if (result.content === 'failed' && result.interval === 'failed') {
    return t(
      'cos.quota_notification.save_error_both',
      'The quota notification message and frequency could not be saved. Please try again.',
    );
  }
  if (result.content === 'failed') {
    return t(
      'cos.quota_notification.save_error_content',
      'The quota notification message could not be saved. Please try again.',
    );
  }
  return t(
    'cos.quota_notification.save_error_interval',
    'The quota notification frequency could not be saved. Please try again.',
  );
}

function getNotificationForbiddenLabel(t: TFunction, othersSaved: boolean): string {
  if (othersSaved) {
    return t(
      'cos.quota_notification.forbidden_others_saved',
      'The other changes have been saved. You do not have permission to change the quota notification settings.',
    );
  }
  return t(
    'cos.quota_notification.forbidden',
    'You do not have permission to change the quota notification settings.',
  );
}

type NotificationSaveOutcome = 'continue' | 'forbidden' | 'stop';

type CosAdvancedFormProps = {
  cosData: AccountType;
  cosName: string | undefined;
  coreAttributesData: GetCoreAttributesResponse | undefined;
  readonlyCOS: boolean;
  isAdvanced: boolean;
};

export const CosAdvancedForm = ({
  cosData,
  cosName,
  coreAttributesData,
  readonlyCOS,
  isAdvanced,
}: CosAdvancedFormProps) => {
  const { cosId } = useParams();
  const [t] = useTranslation();
  const createSnackbar = useSnackbar();
  const queryClient = useQueryClient();
  const modifyCosMutation = useModifyCos(cosId);

  const { data: cosQuotaData } = useCosQuota(cosData?.zimbraId, isAdvanced);
  const quotaState = useCosQuotaState({ cosQuotaData });

  const { data: notificationConfig } = useQuotaNotificationConfig(
    'cos',
    cosData?.zimbraId,
    isAdvanced,
  );
  const notificationState = useQuotaNotificationState({
    target: 'cos',
    id: cosData?.zimbraId,
    config: notificationConfig,
  });
  const notificationRef = useRef<QuotaNotificationHandle>(null);

  const timeItems: TimeItems = [
    { label: t('label.seconds', 'Seconds'), value: 's' },
    { label: t('label.minutes', 'Minutes'), value: 'm' },
    { label: t('label.hours', 'Hours'), value: 'h' },
    { label: t('label.days', 'Days'), value: 'd' },
  ];

  const errorMessage = t(
    'label.something_wrong_error_msg',
    'Something went wrong. Please try again.',
  );

  const pageTitle = t('cos.advanced', 'Advanced');

  const formDefaultValues = {
    ...cosData,
    backupEnabled: !!coreAttributesData?.attributes?.[BACKUP_ENABLED]?.[0]?.value,
    backupSelfUndeleteAllowed:
      !!coreAttributesData?.attributes?.[BACKUP_SELF_UNDELETE_ALLOWED]?.[0]?.value,
  };

  function showErrorSnackbar(label: string): void {
    createSnackbar({
      key: 'error',
      severity: 'error',
      label,
      autoHideTimeout: 3000,
      hideButton: true,
      replace: true,
    });
  }

  /**
   * Content and frequency are separate calls. A failure stops the whole save, because nothing
   * says the other changes will work either, except a 403: the admin has no right on the quota
   * notification, which says nothing about the rest of the form. Then the rest is still saved and
   * the notification stays modified.
   */
  async function saveNotificationSettings(
    hadOtherChanges: boolean,
  ): Promise<NotificationSaveOutcome> {
    const result = await notificationState.save();
    if (result.content !== 'failed' && result.interval !== 'failed') {
      return 'continue';
    }
    if (!result.forbidden) {
      if (result.focusField) {
        notificationRef.current?.focusField(result.focusField);
      }
      showErrorSnackbar(getNotificationSaveErrorLabel(t, result));
      return 'stop';
    }
    if (hadOtherChanges) {
      return 'forbidden';
    }
    showErrorSnackbar(getNotificationForbiddenLabel(t, false));
    return 'stop';
  }

  const form = useForm({
    defaultValues: formDefaultValues,
    validators: {
      onChange: cosAdvancedSchema,
      onSubmit: cosAdvancedSchema,
    },
    onSubmit: async ({ value }) => {
      const { zimbraId = '' } = cosData;
      const hadOtherChanges = !form.state.isDefaultValue || quotaState.isDirty;

      // Nothing is saved, not even the other sections, while the message is invalid.
      const invalidNotificationField = notificationState.validate();
      if (invalidNotificationField) {
        notificationRef.current?.focusField(invalidNotificationField);
        return;
      }

      try {
        await saveBackupAttributes(value, cosName);
        if (isAdvanced && cosName) {
          void queryClient.invalidateQueries({
            queryKey: cosQueryKeys.coreAttributes([
              {
                configType: COS,
                configName: [cosName],
                attrName: [BACKUP_SELF_UNDELETE_ALLOWED, BACKUP_ENABLED],
              },
            ]),
          });
        }
      } catch {
        showErrorSnackbar(errorMessage);
        return;
      }
      await quotaState.save(zimbraId);

      const notificationOutcome = await saveNotificationSettings(hadOtherChanges);
      if (notificationOutcome === 'stop') {
        return;
      }

      const attributes = Object.keys(value)
        .filter(
          (key) => ADVANCED_FIELD_KEYS.has(key as keyof AccountType) && !BACKUP_FIELD_KEYS.has(key),
        )
        .map((ele) => ({
          n: ele,
          _content: value[ele as keyof AccountType]?.toString() ?? '',
        }));

      const body: ModifyCosBody = {
        _jsns: ZIMBRA_ADMIN_URN,
        id: { _content: zimbraId },
        a: attributes,
      };

      modifyCosMutation.mutate(body, {
        onSuccess: () => {
          form.reset(value, { keepDefaultValues: true });
          quotaState.reset();
          if (notificationOutcome === 'forbidden') {
            // replaces the success snackbar: the form must not say everything was saved
            showErrorSnackbar(getNotificationForbiddenLabel(t, true));
          }
        },
      });
    },
  });

  const isFormDirty = useSelector(form.store, (state) => !state.isDefaultValue);
  const isDirty = isFormDirty || quotaState.isDirty || notificationState.isDirty;

  return (
    <FormPageLayout
      title={pageTitle}
      onSave={() => form.handleSubmit()}
      onCancel={() => {
        form.reset();
        quotaState.reset();
        notificationState.reset();
      }}
      unsavedChanges={isDirty}
    >
      <Container mainAlignment="flex-start" width="100%" orientation="vertical">
        {isAdvanced && <COSGeneralOptions form={form} readonlyCOS={readonlyCOS} />}
        <COSForwarding form={form} readonlyCOS={readonlyCOS} />
        {isAdvanced && cosQuotaData && (
          <COSQuotas form={form} quotaState={quotaState} readonlyCOS={readonlyCOS} />
        )}
        {isAdvanced && notificationConfig && (
          <CosQuotaNotification
            state={notificationState}
            config={notificationConfig}
            readonlyCOS={readonlyCOS}
            ref={notificationRef}
          />
        )}
        <COSPassword form={form} readonlyCOS={readonlyCOS} />
        <COSFailedLoginPolicy form={form} readonlyCOS={readonlyCOS} timeItems={timeItems} />
        <COSTimeoutPolicy form={form} readonlyCOS={readonlyCOS} timeItems={timeItems} />
        <COSEmailRetentionPolicy form={form} readonlyCOS={readonlyCOS} timeItems={timeItems} />
      </Container>
    </FormPageLayout>
  );
};
