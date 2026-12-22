/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  ADMINISTRATION,
  CONFIGURATION,
  DELEGATES,
  GENERAL_SECTION,
  PROFILE,
  SECURITY,
  USER_PREFERENCES,
} from '../../constants';

/** A calendar resource is an account: the editor serves both, with a few differences. */
export type AccountKind = 'account' | 'resource';

const ACCOUNT_TABS: ReadonlyArray<string> = [
  GENERAL_SECTION,
  PROFILE,
  CONFIGURATION,
  USER_PREFERENCES,
  SECURITY,
  ADMINISTRATION,
];

const RESOURCE_HIDDEN_TABS: ReadonlySet<string> = new Set([
  USER_PREFERENCES,
  SECURITY,
  ADMINISTRATION,
]);

export function editAccountTabIds(kind: AccountKind, isAdvanced: boolean): Array<string> {
  return [...ACCOUNT_TABS, ...(isAdvanced ? [DELEGATES] : [])].filter(
    (tab) => kind === 'account' || !RESOURCE_HIDDEN_TABS.has(tab),
  );
}
