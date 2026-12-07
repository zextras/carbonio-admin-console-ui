/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQuery } from '@tanstack/react-query';
import { useUserAccount, useUserSettings } from '@zextras/ui-shared';

import { TRUE } from '../constants';
import { checkDomainQuotaRight, DOMAIN_QUOTA_RIGHT } from './check-domain-quota-right';
import { domainQueryKeys } from './domain-query-keys';

/**
 * Whether the current admin may read the quota report of the domain: always for a global admin,
 * for a delegated admin only with the `getDomainQuotaUsage` right on the domain (the same check the
 * storages service performs). False while it is resolving.
 */
export const useCanViewDomainQuotaReport = (domainName: string | undefined): boolean => {
  const currentUser = useUserAccount();
  const userSetting = useUserSettings();
  const isGlobalAdmin = userSetting?.attrs?.zimbraIsAdminAccount === TRUE;
  const granteeId = currentUser?.id ?? '';

  const { data: hasRight } = useQuery({
    queryKey: domainQueryKeys.checkRight(domainName ?? '', granteeId, DOMAIN_QUOTA_RIGHT),
    queryFn: () => checkDomainQuotaRight(domainName!, granteeId),
    enabled: !isGlobalAdmin && !!domainName && !!granteeId,
    staleTime: 5 * 60_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  return isGlobalAdmin || hasRight === true;
};
