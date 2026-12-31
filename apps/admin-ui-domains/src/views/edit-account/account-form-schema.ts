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
import type { TFunction, TOptions } from 'i18next';
import { isEqual } from 'lodash-es';
import { z } from 'zod';

import { GENERAL_SECTION, PROFILE, SECURITY } from '../../constants';
import type { ComputedLimit } from '../../services/account-quota';
import { isValidEmail, isValidPhoneNumber } from '../utility/utils';
import type { AccountKind } from './account-kind';
import { exceedsDomainQuotaLimit } from './parts/quota-utils';

const SURNAME_REQUIRED = 'label.surname_required';
const PASSWORD_TOO_SHORT = 'account_details.password_too_short';
const PASSWORD_EMPTY = 'account_details.password_empty';
const PASSWORD_EMPTY_USE_DELETE = 'account_details.password_empty_use_delete';
const PASSWORDS_DO_NOT_MATCH = 'label.password_and_repeat_password_not_match';
const INVALID_EMAIL = 'label.enter_valid_email_address';
const INVALID_PHONE = 'domain.accounts.phoneNumber.tooltip';
const QUOTA_EXCEEDS_DOMAIN_LIMIT = 'account_details.quota_exceeds_domain_limit';
const INVALID_QUOTA_NOTIFICATION = 'account_details.quota_notification.invalid';

const FIELD_MESSAGES: Record<string, string> = {
  [SURNAME_REQUIRED]: 'Surname is required',
  [PASSWORD_TOO_SHORT]: 'The password must have at least {{min}} characters',
  [PASSWORD_EMPTY]: 'The password cannot be empty',
  [PASSWORD_EMPTY_USE_DELETE]:
    'The password cannot be empty. To remove it, use the delete password button.',
  [PASSWORDS_DO_NOT_MATCH]: 'Passwords do not match',
  [INVALID_EMAIL]: 'Enter valid email Address',
  [INVALID_PHONE]: 'allowed chars are whitespaces, numbers and symbols -+()/,.',
  [QUOTA_EXCEEDS_DOMAIN_LIMIT]: 'The total quota exceeds the domain limit',
};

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

const FIELD_TABS_IN_SCREEN_ORDER: Record<string, string> = {
  sn: GENERAL_SECTION,
  totalComputedQuotaLimit: GENERAL_SECTION,
  'quotaNotification.subject': GENERAL_SECTION,
  'quotaNotification.body': GENERAL_SECTION,
  password: GENERAL_SECTION,
  repeatPassword: GENERAL_SECTION,
  telephoneNumber: PROFILE,
  homePhone: PROFILE,
  mobile: PROFILE,
  pager: PROFILE,
  facsimileTelephoneNumber: PROFILE,
  zimbraPrefPasswordRecoveryAddress: SECURITY,
};

export function getFieldTab(field: string): string | undefined {
  return FIELD_TABS_IN_SCREEN_ORDER[field];
}

type AccountFormSchemaParams = {
  saved: Record<string, unknown>;
  kind: AccountKind;
  domainQuotaLimit?: number;
  canDeletePassword?: boolean;
};

export function buildAccountFormSchema({
  saved,
  kind,
  domainQuotaLimit,
  canDeletePassword = false,
}: AccountFormSchemaParams) {
  const minPasswordLength = Number(saved.zimbraPasswordMinLength) || 0;
  const optionalText = (
    field: string,
    isValid: (value: string) => boolean,
    message: string,
    params?: Record<string, unknown>,
  ) =>
    z
      .string()
      .optional()
      .refine((value) => !value || value === saved[field] || isValid(value), { message, params });
  const phone = (field: string) => optionalText(field, isValidPhoneNumber, INVALID_PHONE);

  return z
    .looseObject({
      sn: z
        .string()
        .default('')
        .refine((value) => kind === 'resource' || value.trim() !== '', {
          message: SURNAME_REQUIRED,
        }),
      password: optionalText(
        'password',
        (value) => value.length >= minPasswordLength,
        PASSWORD_TOO_SHORT,
        { min: minPasswordLength },
      ),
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
    .refine(
      (values) =>
        !saved.password ||
        values.userPassword === '' ||
        !!values.password ||
        !!values.repeatPassword,
      {
        message: canDeletePassword ? PASSWORD_EMPTY_USE_DELETE : PASSWORD_EMPTY,
        path: ['password'],
      },
    )
    .refine((values) => (values.password ?? '') === (values.repeatPassword ?? ''), {
      message: PASSWORDS_DO_NOT_MATCH,
      path: ['repeatPassword'],
    });
}

type AccountFormErrors =
  | Record<string, ReadonlyArray<{ message: string; params?: unknown }>>
  | undefined;

export function getFirstInvalidField(errors: AccountFormErrors): string | undefined {
  const invalidFields = Object.keys(errors ?? {});
  return (
    Object.keys(FIELD_TABS_IN_SCREEN_ORDER).find((field) => invalidFields.includes(field)) ??
    invalidFields[0]
  );
}

export function getFieldErrorMessage(
  errors: AccountFormErrors,
  field: string,
  t: TFunction,
): string | undefined {
  const issue = errors?.[field]?.[0];
  return issue
    ? t(issue.message, FIELD_MESSAGES[issue.message] ?? issue.message, issue.params as TOptions)
    : undefined;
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

export function getSnackbarErrorMessage(errors: AccountFormErrors, t: TFunction): string {
  const field = getFirstInvalidField(errors);
  const issue = field ? errors?.[field]?.[0] : undefined;
  if (!issue) {
    return t('label.something_wrong_error_msg', 'Something went wrong. Please try again.');
  }
  const { message: key, params } = issue;
  const message = SNACKBAR_MESSAGES[key] ?? { key, text: FIELD_MESSAGES[key] ?? key };
  return t(message.key, message.text, params as TOptions);
}
