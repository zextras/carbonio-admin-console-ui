/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { soapFetch } from '@zextras/ui-shared';

import { ZIMBRA_ADMIN_URN } from '../constants';

export type RightTarget = {
  type: 'domain' | 'account';
  by: 'name' | 'id';
  value: string;
};

/**
 * Whether the authenticated admin holds the right on the target.
 * The grantee is identified by id: the mailbox only lets an admin check their own rights
 * (without the extra `checkRightUsr` right) when it is the authenticated account, given by id.
 * @param target The entry the right is checked on.
 * @param granteeId The id of the (authenticated) admin.
 * @param right The name of the right.
 */
export const checkOwnRight = async (
  target: RightTarget,
  granteeId: string,
  right: string,
): Promise<boolean> => {
  const response: unknown = await soapFetch('CheckRight', {
    _jsns: ZIMBRA_ADMIN_URN,
    target: { _content: target.value, type: target.type, by: target.by },
    grantee: { _content: granteeId, type: 'usr', by: 'id' },
    right: { _content: right },
  });

  return typeof response === 'object' && response !== null && 'allow' in response
    ? Boolean(response.allow)
    : false;
};
