/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { contentMaxWidth } from '../content-max-width';

const CAP = '1125px';

describe('contentMaxWidth', () => {
  it('lifts the cap on the resources page when the resources table is full width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/resources', 'full', 'standard')).toBe('none');
  });

  it('keeps the cap on the resources page at standard width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/resources', 'standard', 'standard')).toBe(CAP);
  });

  it('keeps the cap on other pages even when the resources table is full width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/accounts', 'full', 'standard')).toBe(CAP);
  });

  it('lifts the cap on the Global Administrators list when that table is full width', () => {
    expect(contentMaxWidth(CAP, '/global/administrators', 'standard', 'full')).toBe('none');
  });

  it('keeps the cap on the Global Administrators list at standard width', () => {
    expect(contentMaxWidth(CAP, '/global/administrators', 'standard', 'standard')).toBe(CAP);
  });

  it('keeps the cap on the administrators editor even when the list table is full width', () => {
    expect(contentMaxWidth(CAP, '/global/administrators/edit/acc-1', 'standard', 'full')).toBe(CAP);
  });

  it('keeps the cap on other pages even when the administrators table is full width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/accounts', 'standard', 'full')).toBe(CAP);
  });
});
