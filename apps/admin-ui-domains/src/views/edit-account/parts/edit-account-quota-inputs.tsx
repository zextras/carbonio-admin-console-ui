/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { Switch, TextInput } from '@zextras/ui-components';
import { TFunction } from 'i18next';
import { isEqual } from 'lodash-es';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ComputedLimit, QuotaSource } from '../../../services/account-quota';
import { BytesToGB, GbToBytes } from '../../utility/utils';
import { useAccountForm } from '../account-form-context';
import { useAccountFieldError } from '../use-account-field-error';
import { EditAccountQuotaRevertIcon } from './edit-account-quota-revert-icon';
import {
  computedLimitToLimit,
  QuotaLimitValue,
  quotaTextToLimit,
  quotaValueFromLimit,
} from './quota-utils';
import { TotalQuotaSourceIcon } from './total-quota-source-icon';

const QUOTA_FIELD = 'totalComputedQuotaLimit';

function getInputDescription(
  domainQuotaLimit: number | undefined,
  hasError: boolean,
  t: TFunction,
): string | undefined {
  if (domainQuotaLimit === undefined) {
    return undefined;
  }
  const limitInGB = BytesToGB(domainQuotaLimit);
  return hasError
    ? t('label.exceeds_domain_limit', {
        defaultValue: `This value exceeds the domain limit (${limitInGB} GB). Please enter a lower value.`,
        limit: limitInGB,
      })
    : t('label.maximum_allowed_value', {
        defaultValue: `The maximum allowed value is ${limitInGB} GB. Unlimited is not available.`,
        value: limitInGB,
      });
}

function getInheritedValue(
  domainQuotaLimit: number | undefined,
  cosLimit: QuotaLimitValue,
  t: TFunction,
): string | number | undefined {
  if (domainQuotaLimit !== undefined) {
    return BytesToGB(
      typeof cosLimit === 'number' ? Math.min(domainQuotaLimit, cosLimit) : domainQuotaLimit,
    );
  }
  if (cosLimit === 'unlimited') {
    return t('account_details.unlimited', 'Unlimited');
  }
  return cosLimit === undefined ? undefined : BytesToGB(cosLimit);
}

function getLimitedQuota(savedLimit: ComputedLimit | undefined): ComputedLimit {
  return savedLimit?.type === 'limited' ? savedLimit : { type: 'limited', value: GbToBytes(1) };
}

/** Digits and the decimal point only: a number input also accepts signs and exponents. */
function sanitizeQuotaText(text: string): string {
  return text.replaceAll(/[^\d.]/g, '');
}

export const EditAccountQuotaInputs = () => {
  const { form, savedValues, cosDetail, domainQuotaLimit } = useAccountForm();
  const limit: ComputedLimit | undefined = useSelector(form.store, (s) => s.values[QUOTA_FIELD]);
  const source: QuotaSource | undefined = useSelector(
    form.store,
    (s) => s.values.totalQuotaSource,
  );
  const { hasError } = useAccountFieldError(QUOTA_FIELD);
  const [typedText, setTypedText] = useState('');
  const [t] = useTranslation();

  const quotaValue = quotaValueFromLimit(computedLimitToLimit(limit));
  const isUnlimited = quotaValue === 'unlimited';
  const formText = typeof quotaValue === 'number' ? String(quotaValue) : '';
  // What was typed ("0.", "1.50") is lost in the form value, so it is shown as long as it means the same.
  const inputText = isEqual(quotaTextToLimit(typedText), limit) ? typedText : formText;

  const setLimit = (value: ComputedLimit | undefined): void => {
    form.setFieldValue(QUOTA_FIELD, value);
  };

  return (
    <div className="w-full">
      <div className="flex pt-lg pl-lg">
        <Switch
          onClick={() => {
            setLimit(
              isUnlimited ? getLimitedQuota(savedValues[QUOTA_FIELD]) : { type: 'unlimited' },
            );
          }}
          value={isUnlimited}
          disabled={domainQuotaLimit !== undefined}
          label={t('label.unlimited_quota', 'Unlimited quota')}
        />
      </div>
      <div className="flex items-center gap-[0.5rem] pt-lg pl-lg">
        <TextInput
          type="number"
          inputMode="decimal"
          step="any"
          description={getInputDescription(domainQuotaLimit, hasError, t)}
          label={t('label.total_quota_limit_gb', 'Total quota(GB)')}
          name="totalQuota"
          onChange={(e) => {
            const text = sanitizeQuotaText(e.target.value);
            setTypedText(text);
            setLimit(quotaTextToLimit(text));
          }}
          onBlur={() => {
            setTypedText('');
          }}
          value={inputText}
          disabled={isUnlimited}
          hasError={hasError}
          icon={
            source === 'account' ? (
              <EditAccountQuotaRevertIcon
                inheritedValue={getInheritedValue(
                  domainQuotaLimit,
                  computedLimitToLimit(cosDetail.totalComputedQuotaLimit),
                  t,
                )}
                onClick={() => {
                  setLimit(undefined);
                }}
              />
            ) : undefined
          }
        />
        {source !== undefined && <TotalQuotaSourceIcon source={source} />}
      </div>
    </div>
  );
};
