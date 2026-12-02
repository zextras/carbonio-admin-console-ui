/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { getUserLoginAsQueryKey } from './get-user-login-as';
import { addLoginAs, deleteLoginAs } from './login-as';

export const loginAsQueryKey = (accountId: string) => ['login-as', accountId] as const;

export { getLoginAs } from './login-as';

export function useLoginAsMutation(accountId: string, isAuthenticatedAccount: boolean) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => (enabled ? addLoginAs(accountId) : deleteLoginAs(accountId)),
    onSuccess: async (_, enabled) => {
      queryClient.setQueryData(loginAsQueryKey(accountId), enabled);
      if (isAuthenticatedAccount) {
        await queryClient.invalidateQueries({ queryKey: getUserLoginAsQueryKey });
      }
    },
  });
}
