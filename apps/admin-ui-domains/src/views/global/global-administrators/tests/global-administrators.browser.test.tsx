/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useContextBridge } from '@zextras/ui-shared';
import { createBrowserSoapAPIInterceptor, setupBrowserTest, worker } from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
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

describe('GlobalAdministrators (browser)', () => {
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

		it('should render the Administration Rights subtitle', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect.element(page.getByText('Administration Rights')).toBeVisible();
		});

		it('should name the table after the Administration Rights subtitle', async () => {
			setupSearchDirectoryInterceptor();

			setupBrowserTest(<GlobalAdministrators />);

			await expect
				.element(page.getByRole('table', { name: 'Administration Rights', exact: true }))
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

	describe('Editor in the content panel', () => {
		const LIST_PATH = '/global/administrators';
		const editorHeading = () => page.getByRole('heading', { name: 'admin@example.com' });
		const adminsTable = () =>
			page.getByRole('table', { name: 'Administration Rights', exact: true });

		function currentPath(): string | undefined {
			return useContextBridge.getState().functions.getHistory?.()?.location?.pathname;
		}

		function interceptEditedAccount(): void {
			// minimal hydration for the edit-account form
			createBrowserSoapAPIInterceptor('GetAccount', { account: [ADMIN_ACCOUNTS[0]] });
		}

		it('opens the editor in place of the list and changes the URL', async () => {
			setupSearchDirectoryInterceptor();
			interceptEditedAccount();
			setupBrowserTest(<GlobalAdministrators />, { initialRouterEntry: LIST_PATH });

			await page.getByText('admin@example.com').click();

			await expect.element(editorHeading()).toBeVisible();
			await expect.poll(currentPath).toBe(`${LIST_PATH}/edit/acc-admin-1`);
			await expect.element(adminsTable()).not.toBeInTheDocument();
			expect(page.getByRole('dialog').elements()).toHaveLength(0);
		});

		it('shows the list again on its current page after closing the editor', async () => {
			const manyAccounts = Array.from({ length: 15 }, (_, index) =>
				buildAdminAccount(`admin${index + 1}@example.com`, `acc-${index + 1}`, true),
			);
			const offsets: Array<number | undefined> = [];
			worker.use(
				http.post('/service/admin/soap/SearchDirectoryRequest', async ({ request }) => {
					const body = (await request.json()) as {
						Body?: { SearchDirectoryRequest?: { offset?: number; types?: string } };
					};
					const params = body?.Body?.SearchDirectoryRequest;
					// The editor searches the directory too (COS list); only list requests count.
					if (params?.types === 'accounts') {
						offsets.push(params.offset);
					}
					return HttpResponse.json({
						Body: {
							SearchDirectoryResponse: {
								account: manyAccounts,
								searchTotal: manyAccounts.length,
								more: false,
							},
						},
					});
				}),
			);
			createBrowserSoapAPIInterceptor('GetAccount', { account: [manyAccounts[0]] });
			setupBrowserTest(<GlobalAdministrators />, { initialRouterEntry: LIST_PATH });
			await expect.element(page.getByText('admin1@example.com')).toBeVisible();
			await userEvent.click(page.getByRole('button', { name: 'Next page' }));
			await expect.poll(() => offsets.at(-1)).toBe(10);

			await page.getByText('admin1@example.com').click();
			await expect
				.element(page.getByRole('heading', { name: 'admin1@example.com' }))
				.toBeVisible();
			await page.getByRole('button', { name: 'BACK', exact: true }).click();

			await expect.element(adminsTable()).toBeVisible();
			await expect.poll(currentPath).toBe(LIST_PATH);
			expect(offsets.at(-1)).toBe(10);
		});

		it('closes the editor on browser Back', async () => {
			setupSearchDirectoryInterceptor();
			interceptEditedAccount();
			setupBrowserTest(<GlobalAdministrators />, { initialRouterEntry: LIST_PATH });

			await page.getByText('admin@example.com').click();
			await expect.element(editorHeading()).toBeVisible();
			useContextBridge.getState().functions.getHistory?.()?.goBack();

			await expect.element(adminsTable()).toBeVisible();
			await expect.poll(currentPath).toBe(LIST_PATH);
			expect(editorHeading().elements()).toHaveLength(0);
		});

		it('opens the editor from a direct link', async () => {
			setupSearchDirectoryInterceptor();
			interceptEditedAccount();
			setupBrowserTest(<GlobalAdministrators />, {
				initialRouterEntry: `${LIST_PATH}/edit/acc-admin-1`,
			});

			await expect.element(editorHeading()).toBeVisible();
			await expect.element(adminsTable()).not.toBeInTheDocument();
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
