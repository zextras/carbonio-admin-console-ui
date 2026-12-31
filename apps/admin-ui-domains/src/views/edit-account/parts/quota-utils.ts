/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { round } from 'lodash-es';

import { ComputedLimit } from '../../../services/account-quota';
import { BytesToGB, GbToBytes } from '../../utility/utils';

export type QuotaLimitValue = number | 'unlimited' | undefined;

const GB_DECIMALS = 6;

export function computedLimitToLimit(
  computed: ComputedLimit | undefined,
): QuotaLimitValue {
  if (computed === undefined) {
    return undefined;
  }
  return computed.type === 'unlimited' ? 'unlimited' : computed.value;
}

export function quotaValueFromLimit(limit: QuotaLimitValue): QuotaLimitValue {
  if (typeof limit === 'number') {
    return limit > 0 ? round(BytesToGB(limit), GB_DECIMALS) : undefined;
  }
  return limit;
}

export function quotaTextToLimit(text: string): ComputedLimit | undefined {
  const bytes = Math.round(GbToBytes(Number.parseFloat(text)));
  return bytes > 0 ? { type: 'limited', value: bytes } : undefined;
}

export function exceedsDomainQuotaLimit(
  limit: ComputedLimit | undefined,
  domainQuotaLimit: number | undefined,
): boolean {
  return (
    domainQuotaLimit !== undefined && limit?.type === 'limited' && limit.value > domainQuotaLimit
  );
}
