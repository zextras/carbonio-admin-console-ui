/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { Switch, TextInput } from '@zextras/ui-components';
import { useCosList, useCosQuota } from '@zextras/ui-shared';
import { TFunction } from 'i18next';
import { isEqual } from 'lodash-es';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT } from '../../../constants';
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

/** The quota of the saved COS of the account; without one, the account uses the COS named "default". */
function useAccountCosLimit(savedCosId: string | undefined): QuotaLimitValue {
  const { data: cosList } = useCosList({ searchQuery: '', limit: 0, offset: 0 });
  const defaultCosId = cosList?.cos?.find((cos) => cos.name === DEFAULT)?.id;
  const { data: cosQuota } = useCosQuota(savedCosId || defaultCosId, true);
  return computedLimitToLimit(cosQuota?.totalComputedLimit);
}

export const EditAccountQuotaInputs = () => {
  const { form, savedValues, domainQuotaLimit } = useAccountForm();
  const cosLimit = useAccountCosLimit(savedValues.zimbraCOSId);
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
          name={QUOTA_FIELD}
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
                inheritedValue={getInheritedValue(domainQuotaLimit, cosLimit, t)}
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
