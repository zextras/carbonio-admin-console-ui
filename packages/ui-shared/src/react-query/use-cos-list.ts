/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { Attribute } from '../../types';
import { getCosList } from '../services/search-cos-service';

type CosListEntry = {
	id: string;
	name: string;
	a: Array<Attribute>;
};

type CosListResponse = {
	cos?: Array<CosListEntry>;
	searchTotal?: number;
	more?: boolean;
};

type UseCosListOptions<TData = CosListResponse> = {
	searchQuery?: string;
	/** Full LDAP query; when set, replaces keyword-based searchQuery building. */
	query?: string;
	limit: number;
	offset: number;
	sortBy?: string;
	sortAscending?: string;
	attrs?: string;
	enabled?: boolean;
	select?: (res: CosListResponse) => TData;
};

export const useCosList = <TData = CosListResponse>({
	searchQuery = '',
	query,
	limit,
	offset,
	sortBy,
	sortAscending,
	attrs,
	enabled = true,
	select,
}: UseCosListOptions<TData>) => {
	return useQuery({
		queryKey: [
			'cos',
			'list',
			searchQuery,
			query ?? null,
			limit,
			offset,
			sortBy ?? null,
			sortAscending ?? null,
			attrs ?? null,
		],
		queryFn: () =>
			getCosList<CosListResponse>({
				searchKeyWord: searchQuery,
				query,
				limit,
				offset,
				sortBy,
				sortAscending,
				attrs,
			}),
		select,
		enabled,
		staleTime: 30_000,
		retry: 1,
		refetchOnWindowFocus: false,
		placeholderData: keepPreviousData,
	});
};
