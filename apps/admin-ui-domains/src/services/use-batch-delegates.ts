/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { batchService } from '@zextras/ui-shared';

import { assertNoBatchFault } from './assert-no-fault';
import { domainQueryKeys } from './domain-query-keys';

type BatchDelegatesVars = {
  reqObject: Record<string, unknown>;
  otherAccount?: string;
};

export const useBatchDelegates = (accountId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (vars: BatchDelegatesVars) => {
      const response = await batchService(vars.reqObject, vars.otherAccount);
      assertNoBatchFault(response, 'changing the delegates failed');
      return response;
    },
    // Invalidated on failure too: the requests of the batch before the failed
    // one were applied.
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: domainQueryKeys.accountGrants(accountId),
      });
      void queryClient.invalidateQueries({
        queryKey: domainQueryKeys.accountMembership(accountId),
      });
    },
  });
};
