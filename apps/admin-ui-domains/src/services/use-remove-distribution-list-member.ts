/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { removeDistributionListMember } from './distribution-list-member';
import { domainQueryKeys } from './domain-query-keys';

/**
 * Removes `member` from a distribution list. `accountId` is the account whose
 * membership view must refresh (edit-account callers) and is optional; the
 * mutation vars carry `listId`, whose distribution list detail/membership
 * queries are also invalidated. `mutationScope` optionally tags the mutation
 * with a key so `useIsMutating` can track it from unrelated components.
 * Snackbars stay at the call site via `mutate(vars, { onSuccess, onError })`
 * (recorded repo convention).
 */
export const useRemoveDistributionListMember = (accountId?: string, mutationScope?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: mutationScope ? ['distribution-list-member-remove', mutationScope] : undefined,
    mutationFn: ({ listId, member }: { listId: string; member: string }) =>
      removeDistributionListMember({ n: 'id', _content: listId }, { n: 'dlm', _content: member }),
    onSuccess: (_data, { listId }) => {
      if (accountId) {
        void queryClient.invalidateQueries({
          queryKey: domainQueryKeys.accountMembership(accountId),
        });
      }
      void queryClient.invalidateQueries({
        queryKey: domainQueryKeys.distributionList(listId),
      });
      void queryClient.invalidateQueries({
        queryKey: domainQueryKeys.accountListDirectory.base(),
      });
      void queryClient.invalidateQueries({
        queryKey: domainQueryKeys.distributionListMembership(listId),
      });
    },
  });
};
