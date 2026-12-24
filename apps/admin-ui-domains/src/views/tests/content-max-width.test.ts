/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { contentMaxWidth } from '../content-max-width';

const CAP = '1125px';

describe('contentMaxWidth', () => {
  it('lifts the cap on the resources page when the resources table is full width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/resources', 'full')).toBe('none');
  });

  it('keeps the cap on the resources page at standard width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/resources', 'standard')).toBe(CAP);
  });

  it('keeps the cap on other pages even when the resources table is full width', () => {
    expect(contentMaxWidth(CAP, '/domains/domain-1/accounts', 'full')).toBe(CAP);
  });
});
