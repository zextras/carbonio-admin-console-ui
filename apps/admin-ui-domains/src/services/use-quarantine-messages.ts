/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { batchService } from '@zextras/ui-shared';

import {
  buildGetMsgBatch,
  normalizeMessage,
} from '../views/global/global-quarantine/quarantine-message-normalizer';
import type { IncompleteMessage } from '../views/global/global-quarantine/quarantine-types';
import { domainQueryKeys } from './domain-query-keys';
import {
  countQuarantineMessages,
  getQuarantineMessages,
  readQuarantineSearchPage,
} from './get-quarantine-messages-service';

async function loadQuarantineMessagePage(
  accountId: string,
  offset: number,
  limit: number,
): Promise<Array<IncompleteMessage>> {
  const response = await getQuarantineMessages(accountId, {
    offset,
    limit,
  });
  const searchResults = readQuarantineSearchPage(response).hits;
  if (searchResults.length === 0) {
    return [];
  }
  const msgBatchData = await batchService({
    GetMsgRequest: buildGetMsgBatch(searchResults),
    _jsns: 'urn:zimbra',
  });
  return ((msgBatchData?.GetMsgResponse as Array<unknown> | undefined) ?? [])
    .map((item: unknown) =>
      normalizeMessage(
        (item as { m?: Array<Parameters<typeof normalizeMessage>[0]> })?.m?.[0] as Parameters<
          typeof normalizeMessage
        >[0],
      ),
    )
    .filter((m: IncompleteMessage | undefined): m is IncompleteMessage => !!m);
}

export const useQuarantineMessages = (
  accountId: string | undefined,
  pageIndex: number,
  pageSize: number,
) => {
  const offset = pageIndex * pageSize;
  const pageQuery = useQuery({
    queryKey: domainQueryKeys.quarantineMessagePage(offset, pageSize),
    queryFn: () => loadQuarantineMessagePage(accountId!, offset, pageSize),
    enabled: !!accountId,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
  const totalQuery = useQuery({
    queryKey: domainQueryKeys.quarantineMessageTotal(),
    queryFn: () => countQuarantineMessages(accountId!),
    enabled: !!accountId,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  function refetch(): void {
    void pageQuery.refetch();
    void totalQuery.refetch();
  }

  return {
    messages: pageQuery.data ?? [],
    total: totalQuery.data,
    isPending: pageQuery.isPending,
    isError: pageQuery.isError,
    refetch,
  };
};
