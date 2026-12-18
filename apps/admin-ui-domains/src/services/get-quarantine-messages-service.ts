/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { postSoapFetchRequest } from '@zextras/ui-shared';

export type QuarantineMessageSearchParams = {
  offset: number;
  limit: number;
};

const QUARANTINE_COUNT_PAGE_SIZE = 100;

type SearchHit = { id: string };

type SearchResponseBody = {
  Body?: {
    SearchResponse?: {
      m?: Array<SearchHit> | SearchHit;
      more?: unknown;
    };
  };
};

export const getQuarantineMessages = async (
  id: string,
  { offset, limit }: QuarantineMessageSearchParams,
): Promise<SearchResponseBody> =>
  postSoapFetchRequest<object, SearchResponseBody>(
    `/service/admin/soap/SearchRequest`,
    {
      _jsns: 'urn:zimbraMail',
      offset,
      limit,
      needExp: 1,
      recip: '2',
      fullConversation: 1,
      wantContent: 'full',
      sortBy: 'dateDesc',
      // query: 'inId:"2"',
      types: 'message',
    },
    'SearchRequest',
    id,
  );

function toSearchHits(hits: Array<SearchHit> | SearchHit | undefined): Array<SearchHit> {
  if (!hits) {
    return [];
  }
  if (Array.isArray(hits)) {
    return hits;
  }
  return [hits];
}

function isSearchMore(more: unknown): boolean {
  return more === true || more === 1 || more === '1';
}

export function readQuarantineSearchPage(response: SearchResponseBody): {
  hits: Array<SearchHit>;
  more: boolean;
} {
  const search = response?.Body?.SearchResponse;
  return {
    hits: toSearchHits(search?.m),
    more: isSearchMore(search?.more),
  };
}

/** Id-only walk of the same search. Stops when `more` is absent or false. */
async function countQuarantineMessagesFrom(
  accountId: string,
  offset: number,
  total: number,
): Promise<number> {
  const response = await getQuarantineMessages(accountId, {
    offset,
    limit: QUARANTINE_COUNT_PAGE_SIZE,
  });
  const page = readQuarantineSearchPage(response);
  const nextTotal = total + page.hits.length;
  if (!page.more || page.hits.length === 0) {
    return nextTotal;
  }
  return countQuarantineMessagesFrom(accountId, offset + page.hits.length, nextTotal);
}

export async function countQuarantineMessages(accountId: string): Promise<number> {
  return countQuarantineMessagesFrom(accountId, 0, 0);
}
