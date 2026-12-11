/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockAccountListDirectory = vi.hoisted(() => vi.fn());

vi.mock('../account-list-directory-service', () => ({
	accountListDirectory: mockAccountListDirectory,
}));

import {
	parseDistributionListDirectory,
	useDistributionListDirectory,
} from '../use-distribution-list-directory';

function makeWrapper(queryClient: QueryClient) {
	return function QueryWrapper({ children }: { children: ReactNode }): ReactNode {
		return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
	};
}

const PARAMS = {
	attr: 'displayName,zimbraId,zimbraMailStatus',
	type: 'distributionlists,dynamicgroups',
	domainName: 'example.com',
	query: '(&(!(zimbraIsAdminGroup=TRUE)))',
	offset: 0,
	limit: 10,
	sortBy: 'displayName',
	sortAscending: 'asc',
};

describe('parseDistributionListDirectory', () => {
	it('returns the distribution list entries of the response', () => {
		const lists = [{ id: 'dl-1', name: 'team@example.com' }];
		expect(parseDistributionListDirectory({ dl: lists })).toEqual(lists);
	});

	it('returns an empty array for empty responses', () => {
		expect(parseDistributionListDirectory({})).toEqual([]);
	});
});

describe('useDistributionListDirectory', () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it('returns parsed entries and calls the service with the params', async () => {
		const lists = [{ id: 'dl-1', name: 'team@example.com' }];
		mockAccountListDirectory.mockResolvedValue({ dl: lists, searchTotal: 1 });

		const { result } = renderHook(() => useDistributionListDirectory(PARAMS), {
			wrapper: makeWrapper(new QueryClient()),
		});

		await waitFor(() => expect(result.current.data).toEqual(lists));
		expect(mockAccountListDirectory).toHaveBeenCalledWith(
			PARAMS.attr,
			PARAMS.type,
			PARAMS.domainName,
			PARAMS.query,
			PARAMS.offset,
			PARAMS.limit,
			PARAMS.sortBy,
			PARAMS.sortAscending,
		);
	});

	it('applies a custom select projection', async () => {
		mockAccountListDirectory.mockResolvedValue({
			dl: [{ id: 'dl-1', name: 'team@example.com' }],
			searchTotal: 1,
		});

		const { result } = renderHook(
			() =>
				useDistributionListDirectory({
					...PARAMS,
					select: (res) => ({
						lists: parseDistributionListDirectory(res),
						total: res.searchTotal ?? 0,
					}),
				}),
			{ wrapper: makeWrapper(new QueryClient()) },
		);

		await waitFor(() =>
			expect(result.current.data).toEqual({
				lists: [{ id: 'dl-1', name: 'team@example.com' }],
				total: 1,
			}),
		);
	});

	it('skips fetching when disabled', async () => {
		renderHook(() => useDistributionListDirectory(PARAMS, false), {
			wrapper: makeWrapper(new QueryClient()),
		});

		await waitFor(() => expect(mockAccountListDirectory).not.toHaveBeenCalled());
	});
});
