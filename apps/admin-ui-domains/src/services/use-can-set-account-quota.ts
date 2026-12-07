/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQuery } from '@tanstack/react-query';
import { useUserAccount, useUserSettings } from '@zextras/ui-shared';

import { TRUE } from '../constants';
import { checkSetAccountQuotaRight, SET_ACCOUNT_QUOTA_RIGHT } from './check-set-account-quota-right';
import { domainQueryKeys } from './domain-query-keys';

/**
 * Whether the current admin may change the quota of the account: always for a global admin, for a
 * delegated admin only with the right to set the account quota on that account (the same check the
 * storages service performs). False while it is resolving.
 */
export const useCanSetAccountQuota = (accountId: string | undefined): boolean => {
  const currentUser = useUserAccount();
  const userSetting = useUserSettings();
  const isGlobalAdmin = userSetting?.attrs?.zimbraIsAdminAccount === TRUE;
  const granteeId = currentUser?.id ?? '';

  const { data: hasRight } = useQuery({
    queryKey: domainQueryKeys.checkRight(accountId ?? '', granteeId, SET_ACCOUNT_QUOTA_RIGHT),
    queryFn: () => checkSetAccountQuotaRight(accountId!, granteeId),
    enabled: !isGlobalAdmin && !!accountId && !!granteeId,
    staleTime: 5 * 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return isGlobalAdmin || hasRight === true;
};
