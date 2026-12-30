/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type {
  QuotaNotificationDraft,
  QuotaNotificationField,
  QuotaNotificationFieldErrors,
  QuotaNotificationValidationError,
} from '@zextras/ui-shared';
import { validateQuotaNotification } from '@zextras/ui-shared';
import type { TFunction } from 'i18next';
import { isEqual } from 'lodash-es';
import { z } from 'zod';

import type { ComputedLimit } from '../../services/account-quota';
import { isValidEmail, isValidPhoneNumber } from '../utility/utils';
import type { AccountKind } from './account-kind';
import { exceedsDomainQuotaLimit } from './parts/quota-utils';

const SURNAME_REQUIRED = 'label.surname_required';
const PASSWORD_TOO_SHORT = 'label.password_length_msg';
const PASSWORDS_DO_NOT_MATCH = 'label.password_and_repeat_password_not_match';
const INVALID_EMAIL = 'label.enter_valid_email_address';
const INVALID_PHONE = 'domain.accounts.phoneNumber.tooltip';
const QUOTA_EXCEEDS_DOMAIN_LIMIT = 'account_details.quota_exceeds_domain_limit';
const INVALID_QUOTA_NOTIFICATION = 'account_details.quota_notification.invalid';

/** Default texts of the schema messages, which are translation keys. */
const FIELD_MESSAGES: Record<string, string> = {
  [SURNAME_REQUIRED]: 'Surname is required',
  [PASSWORD_TOO_SHORT]: 'Password should be more than 5 character',
  [PASSWORDS_DO_NOT_MATCH]: 'Passwords do not match',
  [INVALID_EMAIL]: 'Enter valid email Address',
  [INVALID_PHONE]: 'allowed chars are whitespaces, numbers and symbols -+()/,.',
  [QUOTA_EXCEEDS_DOMAIN_LIMIT]: 'The total quota exceeds the domain limit',
};

/** A snackbar is read away from the field, so these messages must also name what is invalid. */
const SNACKBAR_MESSAGES: Record<string, { key: string; text: string }> = {
  [INVALID_EMAIL]: {
    key: 'account_details.invalid_recovery_email',
    text: 'The user recovery email is not a valid email address',
  },
  [INVALID_PHONE]: {
    key: 'account_details.invalid_phone_number',
    text: 'Phone numbers can contain only digits, spaces and the symbols -+()/,.',
  },
  [INVALID_QUOTA_NOTIFICATION]: {
    key: INVALID_QUOTA_NOTIFICATION,
    text: 'The quota notification message is not valid. Check its subject and text in the General tab.',
  },
};

type AccountFormSchemaParams = {
  /** The stored values. An invalid value already stored does not block other changes. */
  saved: Record<string, unknown>;
  kind: AccountKind;
  /** In bytes; undefined when the domain has no limit. */
  domainQuotaLimit?: number;
};

export function buildAccountFormSchema({ saved, kind, domainQuotaLimit }: AccountFormSchemaParams) {
  const optionalText = (field: string, isValid: (value: string) => boolean, message: string) =>
    z
      .string()
      .optional()
      .refine((value) => !value || value === saved[field] || isValid(value), { message });
  const phone = (field: string) => optionalText(field, isValidPhoneNumber, INVALID_PHONE);

  return z
    .looseObject({
      // The default makes the check run for an account without the attribute too.
      sn: z
        .string()
        .default('')
        .refine((value) => kind === 'resource' || value.trim() !== '', {
          message: SURNAME_REQUIRED,
        }),
      password: optionalText('password', (value) => value.length >= 6, PASSWORD_TOO_SHORT),
      repeatPassword: z.string().optional(),
      zimbraPrefPasswordRecoveryAddress: optionalText(
        'zimbraPrefPasswordRecoveryAddress',
        isValidEmail,
        INVALID_EMAIL,
      ),
      telephoneNumber: phone('telephoneNumber'),
      homePhone: phone('homePhone'),
      mobile: phone('mobile'),
      pager: phone('pager'),
      facsimileTelephoneNumber: phone('facsimileTelephoneNumber'),
      totalComputedQuotaLimit: z
        .custom<ComputedLimit>()
        .refine(
          (limit) =>
            isEqual(limit, saved.totalComputedQuotaLimit) ||
            !exceedsDomainQuotaLimit(limit, domainQuotaLimit),
          { message: QUOTA_EXCEEDS_DOMAIN_LIMIT },
        )
        .optional(),
      // The params say what to show under the field, which needs more than a fixed text.
      quotaNotification: z
        .custom<QuotaNotificationDraft>()
        .superRefine((draft, ctx) => {
          const savedDraft = saved.quotaNotification as QuotaNotificationDraft;
          Object.entries(validateQuotaNotification(draft, savedDraft)).forEach(([field, error]) => {
            ctx.addIssue({
              code: 'custom',
              path: [field],
              message: INVALID_QUOTA_NOTIFICATION,
              params: error,
            });
          });
        })
        .optional(),
    })
    .refine((values) => (values.password ?? '') === (values.repeatPassword ?? ''), {
      message: PASSWORDS_DO_NOT_MATCH,
      path: ['repeatPassword'],
    });
}

/** The form's `errorMap.onChange`: the schema issues of each invalid field. */
type AccountFormErrors =
  | Record<string, ReadonlyArray<{ message: string; params?: unknown }>>
  | undefined;

export function getFieldErrorMessage(
  errors: AccountFormErrors,
  field: string,
  t: TFunction,
): string | undefined {
  const key = errors?.[field]?.[0]?.message;
  return key ? t(key, FIELD_MESSAGES[key] ?? key) : undefined;
}

export function getQuotaNotificationErrors(
  errors: AccountFormErrors,
): QuotaNotificationFieldErrors {
  const getError = (field: QuotaNotificationField) =>
    errors?.[`quotaNotification.${field}`]?.[0]?.params as
      | QuotaNotificationValidationError
      | undefined;
  return { subject: getError('subject'), body: getError('body') };
}

/** What to tell the admin when a save is refused: the first invalid field. */
export function getSnackbarErrorMessage(errors: AccountFormErrors, t: TFunction): string {
  const key = Object.values(errors ?? {})[0]?.[0]?.message;
  if (!key) {
    return t('label.something_wrong_error_msg', 'Something went wrong. Please try again.');
  }
  const message = SNACKBAR_MESSAGES[key] ?? { key, text: FIELD_MESSAGES[key] ?? key };
  return t(message.key, message.text);
}
