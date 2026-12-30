/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { domainByIdKey } from '@zextras/ui-shared';
import { getQueryClient, setupBrowserTest as _setupBrowserTest, worker } from 'admin-ui-test-utils';
import { noop } from 'lodash-es';
import { http, HttpResponse } from 'msw';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { RestoreDeleteAccountContext } from '../restore-delete-account-context';
import { RestoreDeleteInheritedSelectSection } from '../restore-delete-account-select-section';

const DOMAIN_ID = 'test-domain-id';
const DOMAIN_NAME = 'example.com';
const BACKUP_ACCOUNTS_URL = /\/service\/extension\/zextras_admin\/backup\/getBackupAccounts/;

type BackupAccount = {
	id: string;
	name: string;
	serverName: string;
	status: string;
	creationTimestamp: number;
	deletedTimestamp?: number;
};

const ACCOUNTS: Array<BackupAccount> = [
	{
		id: 'acc-1',
		name: 'alice@example.com',
		serverName: 'mail1.example.com',
		status: 'Active',
		creationTimestamp: new Date('2025-06-15').getTime(),
	},
	{
		id: 'acc-2',
		name: 'bob@example.com',
		serverName: 'mail2.example.com',
		status: 'Deleted',
		creationTimestamp: new Date('2025-03-10').getTime(),
		deletedTimestamp: new Date('2026-01-20').getTime(),
	},
	{
		id: 'acc-3',
		name: 'carol@example.com',
		serverName: 'mail1.example.com',
		status: 'Active',
		creationTimestamp: new Date('2025-11-01').getTime(),
	},
];

function buildAccounts(count: number): Array<BackupAccount> {
	return Array.from({ length: count }, (_, index) => ({
		id: `acc-${index}`,
		name: `user${index}@example.com`,
		serverName: 'mail1.example.com',
		status: 'Deleted',
		creationTimestamp: new Date('2025-06-15').getTime(),
	}));
}

function buildResponse(accounts: Array<BackupAccount>, maxPage: number): object {
	return { accounts, maxPage };
}

function setupGetBackupAccountsInterceptor(accounts: Array<BackupAccount> = ACCOUNTS): void {
	worker.use(
		http.get(BACKUP_ACCOUNTS_URL, () =>
			HttpResponse.json(buildResponse(accounts, Math.max(1, Math.ceil(accounts.length / 10)))),
		),
	);
}

/** Records every request and answers each page from `accounts`, sliced by the requested page size. */
function interceptPagedRequests(accounts: Array<BackupAccount>): Array<URLSearchParams> {
	const requests: Array<URLSearchParams> = [];
	worker.use(
		http.get(BACKUP_ACCOUNTS_URL, ({ request }) => {
			const params = new URL(request.url).searchParams;
			requests.push(params);
			const pageIndex = Number(params.get('page'));
			const pageSize = Number(params.get('pageSize'));
			return HttpResponse.json(
				buildResponse(
					accounts.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize),
					Math.ceil(accounts.length / pageSize),
				),
			);
		}),
	);
	return requests;
}

function seedDomain(): ReturnType<typeof getQueryClient> {
	const queryClient = getQueryClient();
	queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), {
		id: DOMAIN_ID,
		name: DOMAIN_NAME,
		a: [{ n: 'zimbraDomainName', _content: DOMAIN_NAME }],
	});
	return queryClient;
}

function renderWithContext(): ReturnType<typeof _setupBrowserTest> {
	return _setupBrowserTest(
		<RestoreDeleteAccountContext.Provider
			value={{ restoreAccountDetail: null, setRestoreAccountDetail: noop }}
		>
			<RestoreDeleteInheritedSelectSection />
		</RestoreDeleteAccountContext.Provider>,
		{
			queryClient: seedDomain(),
			withDomainIdRoute: true,
			initialRouterEntry: `/${DOMAIN_ID}`,
		},
	);
}

const SelectSectionHarness = () => {
	const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
	return (
		<RestoreDeleteAccountContext.Provider
			value={{ restoreAccountDetail: detail, setRestoreAccountDetail: setDetail }}
		>
			<RestoreDeleteInheritedSelectSection />
			<ds-text as="p">Selected: {(detail?.copyAccount as string) ?? ''}</ds-text>
		</RestoreDeleteAccountContext.Provider>
	);
};

function renderWithSelection(): ReturnType<typeof _setupBrowserTest> {
	return _setupBrowserTest(<SelectSectionHarness />, {
		queryClient: seedDomain(),
		withDomainIdRoute: true,
		initialRouterEntry: `/${DOMAIN_ID}`,
	});
}

function getTable() {
	return page.getByRole('table', { name: 'Restore Account', exact: true });
}

function getRow(name: string) {
	return getTable().getByRole('row').filter({ hasText: name });
}

describe('RestoreDeleteAccountSelectSection (browser)', () => {
	describe('Rendering', () => {
		it('should render the description text about restoring an account', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect
				.element(
					page.getByText(
						/you'll be able to restore an entire account from the backup into a new account/,
					),
				)
				.toBeInTheDocument();
		});

		it('should render the Note text about restored data', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect
				.element(
					page.getByText(
						/all the mails, appointments, contacts, and settings of the account will be restored/,
					),
				)
				.toBeInTheDocument();
		});

		it('should render the search input', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect
				.element(page.getByRole('searchbox', { name: 'Filter Account List' }))
				.toBeInTheDocument();
		});

		it('should name the table after Restore Account', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(getTable()).toBeVisible();
		});

		it('should not offer column personalisation', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(page.getByText('alice@example.com')).toBeVisible();
			await expect.element(page.getByRole('button', { name: /customize/i })).not.toBeInTheDocument();
		});
	});

	describe('Table headers', () => {
		it('should render all column headers', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(page.getByText('Account', { exact: true })).toBeInTheDocument();
			await expect.element(page.getByText('Server Name', { exact: true })).toBeInTheDocument();
			await expect.element(page.getByText('Has Backup', { exact: true })).toBeInTheDocument();
			await expect.element(page.getByText('Creation Date', { exact: true })).toBeInTheDocument();
			await expect.element(page.getByText('Deletion Date', { exact: true })).toBeInTheDocument();
		});
	});

	describe('List with data', () => {
		it('should display account names', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(page.getByText('alice@example.com')).toBeVisible();
			await expect.element(page.getByText('bob@example.com')).toBeVisible();
			await expect.element(page.getByText('carol@example.com')).toBeVisible();
		});

		it('should display server names', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(getRow('bob@example.com').getByText('mail2.example.com')).toBeVisible();
		});

		it('should display Yes for Active status and No for others', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(getRow('alice@example.com').getByText('Yes', { exact: true })).toBeVisible();
			await expect.element(getRow('bob@example.com').getByText('No', { exact: true })).toBeVisible();
		});

		it('should display creation dates in M/D/YYYY format', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(page.getByText('6/15/2025')).toBeVisible();
			await expect.element(page.getByText('3/10/2025')).toBeVisible();
			await expect.element(page.getByText('11/1/2025')).toBeVisible();
		});

		it('should display deletion date when present', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(getRow('bob@example.com').getByText('1/20/2026')).toBeVisible();
		});
	});

	describe('Empty state', () => {
		it('should show the empty state when no accounts exist', async () => {
			setupGetBackupAccountsInterceptor([]);
			await renderWithContext();
			await expect.element(page.getByText('This list is empty.')).toBeVisible();
		});

		it('should keep the search input enabled when the list is empty', async () => {
			setupGetBackupAccountsInterceptor([]);
			await renderWithContext();
			await expect.element(page.getByText('This list is empty.')).toBeVisible();
			await expect
				.element(page.getByRole('searchbox', { name: 'Filter Account List' }))
				.toBeEnabled();
		});
	});

	describe('Search', () => {
		it('should send the typed text as the filter and reset to the first page', async () => {
			const requests = interceptPagedRequests(buildAccounts(15));
			await renderWithContext();
			await expect.element(page.getByText('user0@example.com')).toBeVisible();
			await page.getByRole('button', { name: 'Next page' }).click();
			await expect.poll(() => requests.at(-1)?.get('page')).toBe('1');

			await userEvent.type(page.getByRole('searchbox', { name: 'Filter Account List' }), 'user1');

			await expect
				.poll(
					() => requests.some((params) => params.get('filter') === 'user1' && params.get('page') === '0'),
					{ timeout: 3000 },
				)
				.toBe(true);
		});
	});

	describe('Pagination', () => {
		it('should show the page range and request the next page', async () => {
			const requests = interceptPagedRequests(buildAccounts(15));
			await renderWithContext();

			await expect.element(page.getByText('1–10 of 20')).toBeVisible();
			await page.getByRole('button', { name: 'Next page' }).click();

			await expect.element(page.getByText('user10@example.com')).toBeVisible();
			await expect.poll(() => requests.at(-1)?.get('page')).toBe('1');
			await expect.element(page.getByText('11–20 of 20')).toBeVisible();
		});

		it('should request the new page size when rows per page changes', async () => {
			const requests = interceptPagedRequests(buildAccounts(15));
			await renderWithContext();
			await expect.element(page.getByText('1–10 of 20')).toBeVisible();

			await userEvent.selectOptions(page.getByRole('combobox', { name: 'Rows per page' }), '25');

			await expect.poll(() => requests.at(-1)?.get('pageSize')).toBe('25');
			await expect.element(page.getByText('user14@example.com')).toBeVisible();
		});

		it('should show only the result count when one page is enough', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(page.getByText('10 results')).toBeVisible();
			await expect.element(page.getByRole('button', { name: 'Next page' })).not.toBeInTheDocument();
		});
	});

	describe('Selection', () => {
		it('should seed copyAccount from the clicked backup account', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithSelection();

			await page.getByText('alice@example.com').click();

			await expect
				.element(page.getByText('Selected: alice@example.com', { exact: true }))
				.toBeInTheDocument();
		});

		it('should select the account when its checkbox is checked', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithSelection();
			await expect.element(page.getByText('bob@example.com')).toBeVisible();

			await getRow('bob@example.com').getByRole('checkbox', { name: 'Select row' }).click();

			await expect
				.element(page.getByText('Selected: bob@example.com', { exact: true }))
				.toBeInTheDocument();
		});

		it('should highlight only the selected account row', async () => {
			setupGetBackupAccountsInterceptor();
			await renderWithContext();
			await expect.element(page.getByText('alice@example.com')).toBeVisible();

			await page.getByText('alice@example.com').click();
			await expect.element(getRow('alice@example.com')).toHaveAttribute('data-selected', 'true');

			await page.getByText('bob@example.com').click();
			await expect.element(getRow('bob@example.com')).toHaveAttribute('data-selected', 'true');
			await expect.element(getRow('alice@example.com')).not.toHaveAttribute('data-selected');
		});
	});

	describe('Errors', () => {
		it('should show the error state and reload the rows on Retry', async () => {
			// Every request fails until the admin presses Retry, so a query retry cannot hide the error.
			let failing = true;
			worker.use(
				http.get(BACKUP_ACCOUNTS_URL, () => {
					if (failing) {
						// getSoapFetchRequest parses any JSON body without checking the HTTP status, so only a
						// network failure makes the query fail.
						return HttpResponse.error();
					}
					return HttpResponse.json(buildResponse(ACCOUNTS, 1));
				}),
			);
			await renderWithContext();

			await expect.element(page.getByText('Something went wrong')).toBeVisible();
			failing = false;
			await page.getByRole('button', { name: 'Retry' }).click();

			await expect.element(page.getByText('alice@example.com')).toBeVisible();
		});

		it('should show the error state when a server reports an error', async () => {
			worker.use(
				http.get(BACKUP_ACCOUNTS_URL, () =>
					HttpResponse.json({
						'server-1': { response: { accounts: ACCOUNTS, maxPage: 1 } },
						all_server: { error: { message: 'server-2 unreachable' } },
					}),
				),
			);
			await renderWithContext();

			await expect.element(page.getByText('Something went wrong')).toBeVisible();
		});
	});
});
