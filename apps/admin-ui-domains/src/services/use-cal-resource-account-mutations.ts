/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { domainQueryKeys } from './domain-query-keys';
import { toModifyAttrList } from './modify-account';
import { modifyCalendarResource } from './modify-cal-resource-service';
import { renameCalendarResource } from './rename-cal-resource-service';

type RenameVars = { id: string; newName: string };

type ModifyAttributesVars = { id: string; modifiedData: Record<string, any> };

/**
 * Calendar-resource counterparts of `useRenameAccount` /
 * `useModifyAccountAttributes`, with the same variables, so the account
 * editor can save a resource through the resource-specific SOAP calls.
 */
export function useRenameCalResourceAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: RenameVars) => renameCalendarResource(vars.id, vars.newName),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: domainQueryKeys.accountDetail(vars.id) });
      void queryClient.invalidateQueries({
        queryKey: [...domainQueryKeys.all, 'cal-resource-list'],
      });
    },
  });
}

export function useModifyCalResourceAttributes() {
  return useMutation({
    mutationFn: (vars: ModifyAttributesVars) =>
      modifyCalendarResource(vars.id, toModifyAttrList(vars.modifiedData)),
  });
}
