/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { round } from 'lodash-es';

import { ComputedLimit } from '../../../services/account-quota';
import { BytesToGB, GbToBytes } from '../../utility/utils';

/** Plain limit representation used by the quota inputs. */
export type QuotaLimitValue = number | 'unlimited' | undefined;

/** Enough to show a typed value again after its rounding to whole bytes. */
const GB_DECIMALS = 6;

/**
 * Converts the stored `ComputedLimit` into the plain limit representation
 * used by the quota inputs.
 */
export function computedLimitToLimit(
  computed: ComputedLimit | undefined,
): QuotaLimitValue {
  if (computed === undefined) {
    return undefined;
  }
  return computed.type === 'unlimited' ? 'unlimited' : computed.value;
}

/**
 * Converts a byte/`'unlimited'` limit into the editable GB value.
 */
export function quotaValueFromLimit(limit: QuotaLimitValue): QuotaLimitValue {
  if (typeof limit === 'number') {
    return limit > 0 ? round(BytesToGB(limit), GB_DECIMALS) : undefined;
  }
  return limit;
}

/** Converts the GB text of the quota input into the limit to store; empty and zero mean no limit of its own. */
export function quotaTextToLimit(text: string): ComputedLimit | undefined {
  const bytes = Math.round(GbToBytes(Number.parseFloat(text)));
  return bytes > 0 ? { type: 'limited', value: bytes } : undefined;
}

/** True when a limited quota is over the domain limit, which is undefined when not set. */
export function exceedsDomainQuotaLimit(
  limit: ComputedLimit | undefined,
  domainQuotaLimit: number | undefined,
): boolean {
  return (
    domainQuotaLimit !== undefined && limit?.type === 'limited' && limit.value > domainQuotaLimit
  );
}
