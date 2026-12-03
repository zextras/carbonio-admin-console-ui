/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
vi.mock('@zextras/ui-shared', async (importOriginal) => {
	const actual = await importOriginal<typeof import('@zextras/ui-shared')>();
	return { ...actual, replaceHistory: vi.fn() };
});

import { replaceHistory } from '@zextras/ui-shared';
import {
	createBrowserSoapAPIInterceptor,
	resetMockWorker,
	setupBrowserTest,
	worker,
} from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { type ReactElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { CosList } from '../cos-list';

const mockedReplaceHistory = vi.mocked(replaceHistory);

type CosAttr = { n: string; _content: string };
type CosItem = { name: string; id: string; a: Array<CosAttr> };

function buildCos(
	name: string,
	id: string,
	status = 'active',
	extraAttrs: Array<CosAttr> = [],
): CosItem {
	return {
		name,
		id,
		a: [
			{ n: 'zimbraCosStatus', _content: status },
			{ n: 'cn', _content: name },
			{ n: 'description', _content: `${name} description` },
			...extraAttrs,
		],
	};
}

function interceptCos(coses: Array<CosItem> = [], searchTotal = coses.length) {
	const response = { cos: coses, searchTotal, more: false };
	void createBrowserSoapAPIInterceptor('SearchDirectory', response);
	return createBrowserSoapAPIInterceptor('SearchDirectory', response);
}

type SearchDirectoryParams = {
	query?: string | { _content?: string };
	offset?: number;
	limit?: number;
};

function queryContent(params: SearchDirectoryParams): string {
	const { query } = params;
	if (typeof query === 'string') {
		return query;
	}
	return query?._content ?? '';
}

function interceptDynamicCos(
	handler: (params: SearchDirectoryParams) => {
		cos: Array<CosItem>;
		searchTotal: number;
		more: boolean;
	},
): Array<SearchDirectoryParams> {
	const calls: Array<SearchDirectoryParams> = [];
	worker.use(
		http.post('/service/admin/soap/SearchDirectoryRequest', async ({ request }) => {
			const body = await request.clone().json();
			const params =
				(body as { Body?: { SearchDirectoryRequest?: SearchDirectoryParams } }).Body
					?.SearchDirectoryRequest ?? {};
			calls.push(params);
			return HttpResponse.json({
				Body: { SearchDirectoryResponse: handler(params) },
			});
		}),
	);
	return calls;
}

const SAMPLE_COSES: Array<CosItem> = [
	buildCos('default', 'cos-1', 'active'),
	buildCos('premium', 'cos-2', 'closed'),
];

function setup(ui: ReactElement) {
	return setupBrowserTest(ui);
}

describe('CosList (browser)', () => {
	afterEach(() => {
		resetMockWorker();
		mockedReplaceHistory.mockClear();
	});

	describe('Rendering', () => {
		it('renders the COS List header and catalog count', async () => {
			interceptCos(SAMPLE_COSES, 2);
			await setup(<CosList />);

			await expect.element(page.getByRole('heading', { name: 'COS List' })).toBeVisible();
			await expect.element(page.getByText('2 COS')).toBeVisible();
		});

		it('renders the table column headers', async () => {
			interceptCos([]);
			await setup(<CosList />);

			await expect.element(page.getByText('Cos Name', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Status', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Description', { exact: true })).toBeVisible();
		});

		it('renders the search input', async () => {
			interceptCos(SAMPLE_COSES, 2);
			await setup(<CosList />);

			await expect.element(page.getByLabelText(`I'm looking for this Cos…`)).toBeVisible();
		});

		it('renders the Create COS button and navigates on click', async () => {
			interceptCos(SAMPLE_COSES, 2);
			await setup(<CosList />);

			const createButton = page.getByRole('button', { name: 'Create COS' });
			await expect.element(createButton).toBeVisible();
			await createButton.click();

			expect(mockedReplaceHistory).toHaveBeenCalledWith('/create-new-cos');
		});
	});

	describe('With data', () => {
		it('displays COS names and status labels', async () => {
			interceptCos(SAMPLE_COSES, 2);
			await setup(<CosList />);

			await expect.element(page.getByText('default')).toBeVisible();
			await expect.element(page.getByText('premium')).toBeVisible();
			await expect.element(page.getByText('Active', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Closed', { exact: true })).toBeVisible();
		});

		it('navigates to general information on row click', async () => {
			interceptCos(SAMPLE_COSES, 2);
			await setup(<CosList />);

			await page.getByText('default').click();
			expect(mockedReplaceHistory).toHaveBeenCalledWith('/cos-1/general_information');
		});
	});

	describe('Empty and error', () => {
		it('shows the empty state message when no COS exist', async () => {
			interceptCos([], 0);
			await setup(<CosList />);

			await expect.element(page.getByText('This list is empty.')).toBeVisible();
		});

		it('displays an error state when the API fails', async () => {
			worker.use(
				http.post('/service/admin/soap/SearchDirectoryRequest', () =>
					HttpResponse.json(
						{ Body: { Fault: { Reason: { Text: 'Server error' } } } },
						{ status: 500 },
					),
				),
			);
			await setup(<CosList />);

			await expect.element(page.getByText('Something went wrong')).toBeVisible();
		});
	});

	describe('Search', () => {
		it('keeps the header COS count unfiltered while search narrows the table', async () => {
			interceptDynamicCos((params) => {
				const content = queryContent(params);
				if (content.includes('default')) {
					return {
						cos: [SAMPLE_COSES[0]],
						searchTotal: 1,
						more: false,
					};
				}
				return { cos: SAMPLE_COSES, searchTotal: SAMPLE_COSES.length, more: false };
			});
			await setup(<CosList />);

			await expect.element(page.getByText('2 COS')).toBeVisible();

			const searchInput = page.getByLabelText(`I'm looking for this Cos…`);
			await searchInput.fill('default');

			await expect
				.poll(() => page.getByText('premium').elements(), { timeout: 5000 })
				.toHaveLength(0);
			await expect.element(page.getByText('default')).toBeVisible();
			await expect.element(page.getByText('2 COS')).toBeVisible();
			await expect.element(page.getByText('1 result')).toBeVisible();
		}, 15_000);
	});

	describe('Status filter', () => {
		it('sends a zimbraCosStatus LDAP filter and narrows the table', async () => {
			const calls = interceptDynamicCos((params) => {
				const content = queryContent(params);
				if (content.includes('zimbraCosStatus=closed')) {
					return {
						cos: [SAMPLE_COSES[1]],
						searchTotal: 1,
						more: false,
					};
				}
				return { cos: SAMPLE_COSES, searchTotal: SAMPLE_COSES.length, more: false };
			});
			await setup(<CosList />);

			await expect.element(page.getByText('default')).toBeVisible();

			await page.getByRole('button', { name: /filters/i }).click();
			await page.getByRole('checkbox', { name: 'Closed' }).click();
			await page.getByRole('button', { name: /^apply$/i }).click();

			await expect
				.poll(() => page.getByText('default').elements(), { timeout: 5000 })
				.toHaveLength(0);
			await expect.element(page.getByText('premium')).toBeVisible();
			await expect
				.poll(() => calls.some((c) => queryContent(c).includes('zimbraCosStatus=closed')))
				.toBe(true);
			await expect.element(page.getByText('2 COS')).toBeVisible();
			await expect.element(page.getByText('1 result')).toBeVisible();
		}, 15_000);
	});
});
