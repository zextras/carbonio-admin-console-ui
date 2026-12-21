/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { editAccountTabIds } from '../account-kind';

describe('editAccountTabIds', () => {
  it('lists every tab for accounts', () => {
    expect(editAccountTabIds('account', false)).toEqual([
      'general',
      'profile',
      'configuration',
      'user_preferences',
      'security',
      'administration',
    ]);
  });

  it('omits user preferences and security for resources', () => {
    expect(editAccountTabIds('resource', true)).toEqual([
      'general',
      'profile',
      'configuration',
      'administration',
      'delegates',
    ]);
  });
});
