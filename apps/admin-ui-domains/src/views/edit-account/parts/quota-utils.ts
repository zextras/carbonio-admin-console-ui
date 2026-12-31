/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { ComputedLimit } from '../../../services/account-quota';
import { quotaBytesToGB, quotaGBToBytes } from '../../utility/quota-gb';

export type QuotaLimitValue = number | 'unlimited' | undefined;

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
    return limit > 0 ? quotaBytesToGB(limit) : undefined;
  }
  return limit;
}

export function quotaTextToLimit(text: string): ComputedLimit | undefined {
  const bytes = quotaGBToBytes(text);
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
