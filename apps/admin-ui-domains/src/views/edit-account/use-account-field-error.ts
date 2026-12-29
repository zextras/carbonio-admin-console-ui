/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { useTranslation } from 'react-i18next';

import { useAccountForm } from './account-form-context';
import { getFieldErrorMessage } from './account-form-schema';

type AccountFieldError = {
  hasError: boolean;
  description?: string;
};

/** Error props of an input, shown once its field is edited or a save is attempted. */
export function useAccountFieldError(field: string): AccountFieldError {
  const { form } = useAccountForm();
  const { t } = useTranslation();
  const errors = useSelector(form.store, (s) => s.errorMap.onChange);
  const isRevealed = useSelector(
    form.store,
    (s) => s.submissionAttempts > 0 || !!s.fieldMeta[field]?.isTouched,
  );
  const description = isRevealed ? getFieldErrorMessage(errors, field, t) : undefined;
  return { hasError: description !== undefined, description };
}
