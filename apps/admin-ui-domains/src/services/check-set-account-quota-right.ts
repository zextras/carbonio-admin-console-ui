/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { checkOwnRight } from './check-own-right';

/**
 * The mailbox right the storages service requires from delegated admins to change the quota of an
 * account: the "set" right of `zimbraHABSeniorityIndex`, a deprecated and unused account attribute
 * that stands in for a dedicated right.
 */
export const SET_ACCOUNT_QUOTA_RIGHT = 'set.account.zimbraHABSeniorityIndex';

/**
 * Whether the given admin holds the right to change the quota of the account.
 * @param accountId The id of the account.
 * @param granteeId The id of the (authenticated) admin.
 */
export const checkSetAccountQuotaRight = (accountId: string, granteeId: string): Promise<boolean> =>
  checkOwnRight({ type: 'account', by: 'id', value: accountId }, granteeId, SET_ACCOUNT_QUOTA_RIGHT);
