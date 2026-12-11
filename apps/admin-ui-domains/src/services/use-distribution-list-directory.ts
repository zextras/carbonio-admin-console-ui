/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { accountListDirectory } from './account-list-directory-service';
import { domainQueryKeys } from './domain-query-keys';

export type DistributionListDirectoryParams<TData = Array<DistributionListDirectoryEntry>> = {
	attr: string;
	type: string;
	domainName?: string;
	query: string;
	offset: number;
	limit: number;
	sortBy?: string;
	sortAscending?: string;
	select?: (res: DistributionListDirectoryResponse) => TData;
};

export type DistributionListDirectoryEntry = {
	id: string;
	name: string;
	dynamic?: boolean;
	a?: Array<{ n: string; _content: string }>;
	[key: string]: unknown;
};

export type DistributionListDirectoryResponse = {
	dl?: Array<DistributionListDirectoryEntry>;
	searchTotal?: number;
	more?: boolean;
};

export function parseDistributionListDirectory(
	res: DistributionListDirectoryResponse,
): Array<DistributionListDirectoryEntry> {
	return res?.dl ?? [];
}

export function useDistributionListDirectory<
	TData = Array<DistributionListDirectoryEntry>,
>(params: DistributionListDirectoryParams<TData>, enabled = true) {
	return useQuery({
		queryKey: domainQueryKeys.distributionLists.search(params),
		queryFn: () =>
			accountListDirectory(
				params.attr,
				params.type,
				params.domainName,
				params.query,
				params.offset,
				params.limit,
				params.sortBy,
				params.sortAscending,
			) as Promise<DistributionListDirectoryResponse>,
		select: params.select ?? (parseDistributionListDirectory as (res: DistributionListDirectoryResponse) => TData),
		enabled,
		staleTime: 30_000,
		retry: 1,
		placeholderData: keepPreviousData,
		refetchOnWindowFocus: false,
	});
}
