/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import type {
  QuotaNotificationContentOption,
  QuotaNotificationDraft,
  QuotaNotificationField,
  QuotaNotificationFieldErrors,
  QuotaNotificationState,
} from '@zextras/ui-shared';
import {
  getSavedQuotaNotification,
  isQuotaNotificationChanged,
  QUOTA_NOTIFICATION_FIELD_MAX_LENGTH,
  truncateToCodePoints,
} from '@zextras/ui-shared';

import { useAccountForm } from './account-form-context';
import { getQuotaNotificationErrors } from './account-form-schema';

/** What the section remembers besides the form value: nothing here is saved. */
export type QuotaNotificationView = {
  /** The text typed so far, shown again after a visit to the inherited message. */
  typedText?: Pick<QuotaNotificationDraft, 'subject' | 'body'>;
  editedFields: Partial<Record<QuotaNotificationField, boolean>>;
  serverErrors: QuotaNotificationFieldErrors;
  openCards: Partial<Record<QuotaNotificationContentOption, boolean>>;
};

export const INITIAL_QUOTA_NOTIFICATION_VIEW: QuotaNotificationView = {
  editedFields: {},
  serverErrors: {},
  openCards: {},
};

export type AccountQuotaNotificationState = Omit<
  QuotaNotificationState,
  'isDirty' | 'isContentDirty' | 'isIntervalDirty' | 'validate' | 'save' | 'reset'
>;

/**
 * The quota notification settings of the account form. The form holds them only while they differ
 * from the saved ones, so the saved ones can load or change at any time.
 */
export function useAccountQuotaNotification(): AccountQuotaNotificationState {
  const { form, quotaNotification } = useAccountForm();
  const { config, view, setView } = quotaNotification;
  const edited = useSelector(
    form.store,
    (s) => s.values.quotaNotification as QuotaNotificationDraft | undefined,
  );
  const formErrors = useSelector(form.store, (s) => s.errorMap.onChange);
  const isSaveAttempted = useSelector(form.store, (s) => s.submissionAttempts > 0);

  const saved = getSavedQuotaNotification('accounts', config);
  const draft = edited ?? { ...saved, ...view.typedText };
  const schemaErrors = getQuotaNotificationErrors(formErrors);

  function getError(field: QuotaNotificationField) {
    const isRevealed = isSaveAttempted || view.editedFields[field];
    return view.serverErrors[field] ?? (isRevealed ? schemaErrors[field] : undefined);
  }

  function update(patch: Partial<QuotaNotificationDraft>): void {
    const next = { ...draft, ...patch };
    form.setFieldValue(
      'quotaNotification',
      isQuotaNotificationChanged(next, saved) ? next : undefined,
    );
    setView((prev) => ({ ...prev, typedText: { subject: next.subject, body: next.body } }));
  }

  function setText(field: QuotaNotificationField, value: string): void {
    update({ [field]: truncateToCodePoints(value, QUOTA_NOTIFICATION_FIELD_MAX_LENGTH[field]) });
    setView((prev) => ({
      ...prev,
      editedFields: { ...prev.editedFields, [field]: true },
      serverErrors: { ...prev.serverErrors, [field]: undefined },
    }));
  }

  function isCardOpen(option: QuotaNotificationContentOption): boolean {
    return view.openCards[option] ?? draft.option === option;
  }

  return {
    ...draft,
    errors: { subject: getError('subject'), body: getError('body') },
    isCardOpen,
    toggleCard: (option) => {
      setView((prev) => ({
        ...prev,
        openCards: { ...prev.openCards, [option]: !isCardOpen(option) },
      }));
    },
    setOption: (option) => {
      update({ option });
      setView((prev) => ({
        ...prev,
        openCards: {},
        serverErrors: option === 'inherit' ? {} : prev.serverErrors,
      }));
    },
    setSubject: (value) => setText('subject', value),
    setBody: (value) => setText('body', value),
    setInterval: (interval) => update({ interval }),
  };
}
