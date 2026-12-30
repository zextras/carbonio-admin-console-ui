/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import {
  computedLimitToLimit,
  exceedsDomainQuotaLimit,
  quotaValueFromLimit,
} from '../quota-utils';

const GB = 1024 ** 3;

describe('computedLimitToLimit', () => {
  it('should convert a limited value', () => {
    expect(computedLimitToLimit({ type: 'limited', value: 5 * GB })).toBe(5 * GB);
  });

  it('should pass unlimited through', () => {
    expect(computedLimitToLimit({ type: 'unlimited' })).toBe('unlimited');
  });

  it('should map undefined to undefined', () => {
    expect(computedLimitToLimit(undefined)).toBeUndefined();
  });
});

describe('quotaValueFromLimit', () => {
  it('should convert positive byte limits to GB', () => {
    expect(quotaValueFromLimit(5 * GB)).toBe(5);
  });

  it('should hide the rounding of a decimal value to whole bytes', () => {
    expect(quotaValueFromLimit(1_181_116_006)).toBe(1.1);
  });

  it('should map zero to undefined', () => {
    expect(quotaValueFromLimit(0)).toBeUndefined();
  });

  it('should pass unlimited and undefined through', () => {
    expect(quotaValueFromLimit('unlimited')).toBe('unlimited');
    expect(quotaValueFromLimit(undefined)).toBeUndefined();
  });
});

describe('exceedsDomainQuotaLimit', () => {
  it('should be true when the quota is over the domain limit, even by one byte', () => {
    expect(exceedsDomainQuotaLimit({ type: 'limited', value: 10 * GB + 1 }, 10 * GB)).toBe(true);
  });

  it('should be false when the quota is within the domain limit', () => {
    expect(exceedsDomainQuotaLimit({ type: 'limited', value: 10 * GB }, 10 * GB)).toBe(false);
    expect(exceedsDomainQuotaLimit({ type: 'limited', value: 9 * GB }, 10 * GB)).toBe(false);
  });

  it('should be false without a domain limit or a limited quota', () => {
    expect(exceedsDomainQuotaLimit({ type: 'limited', value: 11 * GB }, undefined)).toBe(false);
    expect(exceedsDomainQuotaLimit(undefined, 10 * GB)).toBe(false);
    expect(exceedsDomainQuotaLimit({ type: 'unlimited' }, 10 * GB)).toBe(false);
  });
});
