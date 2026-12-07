/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { soapFetch } from '@zextras/ui-shared';

import { ZIMBRA_ADMIN_URN } from '../constants';

/** The mailbox right the storages service requires from delegated admins to read a domain quota. */
export const DOMAIN_QUOTA_RIGHT = 'getDomainQuotaUsage';

/**
 * Whether the given admin holds the domain quota right on the domain.
 * The grantee is identified by id: the mailbox only lets an admin check their own rights
 * (without the extra `checkRightUsr` right) when it is the authenticated account, given by id.
 * @param domainName The name of the domain.
 * @param granteeId The id of the (authenticated) admin.
 */
export const checkDomainQuotaRight = async (
  domainName: string,
  granteeId: string,
): Promise<boolean> => {
  const response: unknown = await soapFetch('CheckRight', {
    _jsns: ZIMBRA_ADMIN_URN,
    target: { _content: domainName, type: 'domain', by: 'name' },
    grantee: { _content: granteeId, type: 'usr', by: 'id' },
    right: { _content: DOMAIN_QUOTA_RIGHT },
  });

  return typeof response === 'object' && response !== null && 'allow' in response
    ? Boolean(response.allow)
    : false;
};
