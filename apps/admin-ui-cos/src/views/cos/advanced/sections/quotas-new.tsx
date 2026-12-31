/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { Container, NumberInput, Switch, Tooltip } from '@zextras/ui-components';
import type { ComputedLimit, QuotaSource } from '@zextras/ui-shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { quotaBytesToGB, quotaGBToBytes } from '../../../utility/quota-gb';
import { QuotaRevertIcon } from '../fields/quota-revert-icon';

type COSQuotasNewProps = {
  totalComputedQuotaLimit: ComputedLimit | undefined;
  totalQuotaSource?: QuotaSource;
  initialTotalComputedQuotaLimit: ComputedLimit | undefined;
  onChange: (value?: ComputedLimit) => void;
  readonlyCOS: boolean;
  showRevertButton: boolean;
};

const UNLIMITED = 'unlimited';

function getQuotaText(limit: ComputedLimit | undefined): string {
  if (limit === undefined) return '';
  if (limit.type === 'unlimited') return UNLIMITED;
  return limit.value > 0 ? String(quotaBytesToGB(limit.value)) : '';
}

function getLimitedQuota(initialLimit: ComputedLimit | undefined): ComputedLimit {
  return initialLimit?.type === 'limited'
    ? { type: 'limited', value: initialLimit.value }
    : { type: 'limited', value: quotaGBToBytes('1') };
}

export const COSQuotasNew = ({
  totalComputedQuotaLimit,
  totalQuotaSource,
  initialTotalComputedQuotaLimit,
  onChange,
  readonlyCOS,
  showRevertButton,
}: COSQuotasNewProps) => {
  const [t] = useTranslation();

  const [quotaOverride, setQuotaOverride] = useState<string | undefined>(undefined);
  const [prevTotal, setPrevTotal] = useState(totalComputedQuotaLimit);
  const [prevInitial, setPrevInitial] = useState(initialTotalComputedQuotaLimit);

  if (totalComputedQuotaLimit !== prevTotal || initialTotalComputedQuotaLimit !== prevInitial) {
    setPrevTotal(totalComputedQuotaLimit);
    setPrevInitial(initialTotalComputedQuotaLimit);
    if (totalComputedQuotaLimit === initialTotalComputedQuotaLimit) {
      setQuotaOverride(undefined);
    }
  }

  const quotaText = quotaOverride ?? getQuotaText(totalComputedQuotaLimit);
  const isUnlimited = quotaText === UNLIMITED;

  const inputOnChange = (text: string) => {
    const value = quotaGBToBytes(text);
    setQuotaOverride(text);
    if (value > 0) {
      onChange({ type: 'limited', value });
    }
  };

  const inputOnBlur = () => {
    setQuotaOverride((text) =>
      text === undefined || quotaGBToBytes(text) > 0 ? text : '',
    );
  };

  const switchOnChange = () => {
    const limit: ComputedLimit = isUnlimited
      ? getLimitedQuota(initialTotalComputedQuotaLimit)
      : { type: 'unlimited' };
    onChange(limit);
    setQuotaOverride(getQuotaText(limit));
  };

  const icon = totalQuotaSource === 'global' ? 'GlobeOutline' : undefined;

  const tooltipLabel =
    totalQuotaSource === 'global'
      ? t('label.quota.source.global', 'Quota inherited from the global configuration')
      : undefined;

  const showQuotaSourceIcon = totalQuotaSource !== undefined && totalQuotaSource !== 'cos';

  const onChangeReset = () => {
    setQuotaOverride(undefined);
    onChange(undefined);
  };

  const revertLabel = t('cos_quota.click_to_revert', 'Click to revert to the inherited value');

  return (
    <Container padding={{ right: 'large' }} gap={'1rem'}>
      <Container mainAlignment={'flex-start'} orientation={'horizontal'} gap={'0.5rem'}>
        <Switch
          onClick={switchOnChange}
          value={isUnlimited}
          disabled={readonlyCOS}
          label={t('label.unlimited_quota', 'Unlimited quota')}
        />
      </Container>
      <Container
        orientation={'horizontal'}
        gap={'0.5rem'}
        mainAlignment={'flex-start'}
        crossAlignment={'center'}
      >
        <NumberInput
          allowDecimals
          label={t('label.total_quota_limit_gb', 'Total quota(GB)')}
          value={isUnlimited ? '' : quotaText}
          name="totalQuota"
          onChange={inputOnChange}
          onBlur={inputOnBlur}
          disabled={readonlyCOS || isUnlimited}
          icon={
            showRevertButton ? (
              <QuotaRevertIcon label={revertLabel} onClick={onChangeReset} />
            ) : undefined
          }
        />
        {showQuotaSourceIcon && (
          <Tooltip placement={'top-end'} label={tooltipLabel}>
            <ds-icon icon={icon} size="large" />
          </Tooltip>
        )}
      </Container>
    </Container>
  );
};
