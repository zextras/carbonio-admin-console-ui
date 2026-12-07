/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { checkOwnRight } from './check-own-right';

/** The mailbox right the storages service requires from delegated admins to read a domain quota. */
export const DOMAIN_QUOTA_RIGHT = 'getDomainQuotaUsage';

/**
 * Whether the given admin holds the domain quota right on the domain.
 * @param domainName The name of the domain.
 * @param granteeId The id of the (authenticated) admin.
 */
export const checkDomainQuotaRight = (domainName: string, granteeId: string): Promise<boolean> =>
  checkOwnRight({ type: 'domain', by: 'name', value: domainName }, granteeId, DOMAIN_QUOTA_RIGHT);
