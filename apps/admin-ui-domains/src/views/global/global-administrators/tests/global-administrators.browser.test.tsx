/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
	createBrowserSoapAPIInterceptor,
	resetMockWorker,
	setupBrowserTest,
	worker,
} from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { GlobalAdministrators } from '../global-administrators';

type AccountEntry = {
	name: string;
	id: string;
	a: Array<{ n: string; _content: string }>;
};

function buildAdminAccount(name: string, id: string, isGlobal: boolean): AccountEntry {
	return {
		name,
		id,
		a: [
			{ n: 'mail', _content: name },
			{ n: 'displayName', _content: name.split('@')[0] },
			{ n: 'zimbraAccountStatus', _content: 'active' },
			{ n: 'zimbraIsAdminAccount', _content: isGlobal ? 'TRUE' : 'FALSE' },
			{ n: 'zimbraIsDelegatedAdminAccount', _content: isGlobal ? 'FALSE' : 'TRUE' },
			{ n: 'zimbraIsSystemAccount', _content: 'FALSE' },
			{ n: 'zimbraIsExternalVirtualAccount', _content: 'FALSE' },
			{ n: 'description', _content: `${isGlobal ? 'Global' : 'Delegated'} admin account` },
		],
	};
}

const ADMIN_ACCOUNTS: Array<AccountEntry> = [
	buildAdminAccount('admin@example.com', 'acc-admin-1', true),
	buildAdminAccount('delegated@example.com', 'acc-del-1', false),
	buildAdminAccount('delegated2@corp.com', 'acc-del-2', false),
];

function setupSearchDirectoryInterceptor(
	accounts: Array<AccountEntry> = ADMIN_ACCOUNTS,
): Promise<unknown> {
	return createBrowserSoapAPIInterceptor('SearchDirectory', {
		account: accounts,
		searchTotal: accounts.length,
		more: false,
	});
}

type SearchDirectoryParams = {
	query?: string | { _content?: string };
	offset?: number;
	limit?: number;
	types?: string;
};

function queryContent(params: SearchDirectoryParams): string {
	const { query } = params;
	if (typeof query === 'string') {
		return query;
	}
	return query?._content ?? '';
}

function interceptDynamicSearchDirectory(
	handler: (params: SearchDirectoryParams) => {
		account: Array<AccountEntry>;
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

describe('GlobalAdministrators (browser)', () => {
	afterEach(() => {
		resetMockWorker();
	});

	beforeEach(() => {
		// Intercept the catalog service check to prevent MSW warnings
		createBrowserSoapAPIInterceptor('GetInfo', {
			attrs: { attr: [] },
		});
	});

	describe('Rendering', () => {
		it('should render the Administrators header', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('Administrators')).toBeVisible();
		});

		it('should render the total administrators count', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('3 administrators')).toBeVisible();
		});

		it('should name the table after Administrators', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect
				.element(page.getByRole('table', { name: 'Administrators', exact: true }))
				.toBeVisible();
		});

		it('should render table headers', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('Account', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Type', { exact: true })).toBeVisible();
			await expect.element(page.getByText('domain', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Description', { exact: true })).toBeVisible();
		});
	});

	describe('Account list with data', () => {
		it('should display admin accounts after loading', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('admin@example.com')).toBeVisible();
			await expect.element(page.getByText('delegated@example.com')).toBeVisible();
			await expect.element(page.getByText('delegated2@corp.com')).toBeVisible();
		});

		it('should show correct account types', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('Admin', { exact: true })).toBeVisible();
			await expect
				.element(page.getByText('DelegatedAdmin', { exact: true }).first())
				.toBeVisible();
		});

		it('should show domain extracted from account name', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect
				.element(page.getByText('example.com', { exact: true }).first())
				.toBeVisible();
			await expect
				.element(page.getByText('corp.com', { exact: true }))
				.toBeVisible();
		});

		it('should show account descriptions', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect
				.element(page.getByText('Global admin account'))
				.toBeVisible();
			await expect
				.element(page.getByText('Delegated admin account').first())
				.toBeVisible();
		});
	});

	describe('Empty state', () => {
		it('should show empty state when no admin accounts exist', async () => {
			setupSearchDirectoryInterceptor([]);

			setupBrowserTest(<GlobalAdministrators />);

			await expect
				.element(page.getByText('This list is empty.'))
				.toBeVisible();
		});

		it('should show help text in empty state', async () => {
			setupSearchDirectoryInterceptor([]);

			setupBrowserTest(<GlobalAdministrators />);

			await expect
				.element(page.getByText(/You can create a new Account/))
				.toBeVisible();
		});
	});

	describe('API interaction', () => {
		it('should send SearchDirectory request with admin filter query', async () => {
			const interceptor = setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			const requestParams = (await interceptor) as any;
			expect(requestParams.types).toBe('accounts');
			expect(requestParams.query).toContain('zimbraIsAdminAccount=TRUE');
			expect(requestParams.query).toContain('zimbraIsDelegatedAdminAccount=TRUE');
		});

		it('should request correct offset and limit', async () => {
			const interceptor = setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			const requestParams = (await interceptor) as any;
			expect(requestParams.offset).toBe(0);
			expect(requestParams.limit).toBe(10);
		});
	});

	describe('Edit account flow', () => {
		it('should open the edit-account view when a row is clicked', async () => {
			setupSearchDirectoryInterceptor();
			// minimal hydration for the edit-account form
			createBrowserSoapAPIInterceptor('GetAccount', {
				account: [ADMIN_ACCOUNTS[0]],
			});

			setupBrowserTest(<GlobalAdministrators />);

			await page.getByText('admin@example.com').click();

			// the edit view shows the account name as its title
			await expect
				.element(page.getByRole('heading', { name: 'admin@example.com' }))
				.toBeVisible();
		});

		it('should open the edit-account view from the direct edit row action', async () => {
			setupSearchDirectoryInterceptor();
			createBrowserSoapAPIInterceptor('GetAccount', {
				account: [ADMIN_ACCOUNTS[0]],
			});

			await setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('admin@example.com')).toBeVisible();
			await page.getByRole('button', { name: /Edit account for admin@example.com/ }).click();

			await expect
				.element(page.getByRole('heading', { name: 'admin@example.com' }))
				.toBeVisible();
		});
	});

	describe('Search, filter, pagination, and errors', () => {
		it('should filter by type when Admin is selected', async () => {
			const calls = interceptDynamicSearchDirectory(() => ({
				account: [ADMIN_ACCOUNTS[0]],
				searchTotal: 1,
				more: false,
			}));

			await setupBrowserTest(<GlobalAdministrators />);
			await expect.element(page.getByText('admin@example.com')).toBeVisible();

			await page.getByRole('button', { name: /filters/i }).click();
			const filtersDialog = page.getByRole('dialog', { name: 'Filters' });
			await filtersDialog.getByText('Admin', { exact: true }).click();
			await filtersDialog.getByRole('button', { name: /^APPLY$/i }).click();

			await expect
				.poll(() =>
					calls.some(
						(call) =>
							queryContent(call).includes('zimbraIsAdminAccount=TRUE') &&
							!queryContent(call).includes('zimbraIsDelegatedAdminAccount=TRUE'),
					),
				)
				.toBe(true);
		});

		it('should allow typing in the search input', async () => {
			setupSearchDirectoryInterceptor();

			await setupBrowserTest(<GlobalAdministrators />);

			const searchInput = page.getByLabelText(`I'm looking for this account…`);
			await userEvent.type(searchInput, 'admin');
			await expect.element(searchInput).toHaveValue('admin');
		});

		it('should request the next page when total exceeds ten', async () => {
			const manyAdmins = Array.from({ length: 15 }, (_, index) =>
				buildAdminAccount(`admin${index}@example.com`, `acc-${index}`, true),
			);
			const calls = interceptDynamicSearchDirectory((params) => {
				const offset = params.offset ?? 0;
				return {
					account: manyAdmins.slice(offset, offset + 10),
					searchTotal: manyAdmins.length,
					more: offset + 10 < manyAdmins.length,
				};
			});

			await setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('admin0@example.com')).toBeVisible();
			await expect.element(page.getByText('1–10 of 15')).toBeVisible();
			await page.getByRole('button', { name: 'Next page' }).click();

			await expect.poll(() => calls.some((call) => call.offset === 10)).toBe(true);
		});

		it('should show an error state when the search fails', async () => {
			worker.use(
				http.post('/service/admin/soap/SearchDirectoryRequest', () =>
					HttpResponse.json(
						{ Body: { Fault: { Reason: { Text: 'Search failed' } } } },
						{ status: 500 },
					),
				),
			);

			await setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('Something went wrong')).toBeVisible();
		});
	});

	describe('Single admin account', () => {
		it('should render one account correctly', async () => {
			const singleAdmin = [buildAdminAccount('root@test.org', 'acc-root-1', true)];
			setupSearchDirectoryInterceptor(singleAdmin);

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('root@test.org')).toBeVisible();
			await expect.element(page.getByText('Admin', { exact: true })).toBeVisible();
			await expect.element(page.getByText('test.org', { exact: true })).toBeVisible();
		});
	});
});
