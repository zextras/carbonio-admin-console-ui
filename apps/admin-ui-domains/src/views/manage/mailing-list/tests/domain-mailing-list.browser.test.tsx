/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { domainByIdKey } from '@zextras/ui-shared';
import {
	createBrowserSoapAPIInterceptor,
	getQueryClient,
	heldSoapApiForBrowser,
	resetMockWorker,
	setupBrowserTest as _setupBrowserTest,
	worker,
} from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { type ReactElement } from 'react';
import { useNavigate } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { type RenderResult } from 'vitest-browser-react';

import { DomainMailingList } from '../domain-mailing-list';

const DOMAIN_ID = 'test-domain-id';
const DOMAIN_NAME = 'example.com';
const OTHER_DOMAIN_ID = 'other-domain-id';
const OTHER_DOMAIN_NAME = 'other.example.com';

const OpenOtherDomain = () => {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(`/${OTHER_DOMAIN_ID}`)}>
      Open other domain
    </button>
  );
};

function holdGetDomain(id: string, name: string): { release: () => void } {
  return heldSoapApiForBrowser('GetDomain', {
    domain: [{ id, name, a: [{ n: 'zimbraDomainName', _content: name }] }],
  });
}

function setupBrowserTest(ui: ReactElement): Promise<RenderResult> {
	const queryClient = getQueryClient();
	queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), {
		id: DOMAIN_ID,
		name: DOMAIN_NAME,
		a: [{ n: 'zimbraDomainName', _content: DOMAIN_NAME }],
	});
	return _setupBrowserTest(ui, {
		queryClient,
		withDomainIdRoute: true,
		initialRouterEntry: `/${DOMAIN_ID}`,
	});
}

type DlAttribute = { n: string; _content: string };

type DlEntry = {
	name: string;
	id: string;
	dynamic: boolean;
	a: Array<DlAttribute>;
};

function buildDistributionList(
	email: string,
	id: string,
	overrides: {
		displayName?: string;
		mailStatus?: string;
		hideInGal?: string;
		description?: string;
		dynamic?: boolean;
	} = {},
): DlEntry {
	const {
		displayName = email.split('@')[0],
		mailStatus = 'enabled',
		hideInGal = 'FALSE',
		description = '',
		dynamic = false,
	} = overrides;
	return {
		name: email,
		id,
		dynamic,
		a: [
			{ n: 'displayName', _content: displayName },
			{ n: 'zimbraMailStatus', _content: mailStatus },
			{ n: 'zimbraHideInGal', _content: hideInGal },
			{ n: 'description', _content: description },
			{ n: 'zimbraId', _content: id },
		],
	};
}

const DISTRIBUTION_LISTS: Array<DlEntry> = [
	buildDistributionList('team@example.com', 'dl-1', {
		displayName: 'Team List',
		mailStatus: 'enabled',
		description: 'Team mailing list',
	}),
	buildDistributionList('news@example.com', 'dl-2', {
		displayName: 'News List',
		mailStatus: 'disabled',
		hideInGal: 'TRUE',
		description: 'Newsletter',
		dynamic: true,
	}),
	buildDistributionList('support@example.com', 'dl-3', {
		displayName: 'Support List',
		mailStatus: 'enabled',
		description: 'Support channel',
	}),
];

type SearchDirectoryParams = {
	query?: string | { _content?: string };
	offset?: number;
	limit?: number;
	types?: string;
	domain?: string;
};

function queryContent(params: SearchDirectoryParams): string {
	const { query } = params;
	if (typeof query === 'string') {
		return query;
	}
	return query?._content ?? '';
}

function setupSearchDirectoryInterceptor(
	dlList: Array<DlEntry> = DISTRIBUTION_LISTS,
	searchTotal = dlList.length,
): Promise<SearchDirectoryParams> {
	return createBrowserSoapAPIInterceptor('SearchDirectory', {
		dl: dlList,
		searchTotal,
		more: false,
	});
}

function interceptDynamicSearchDirectory(
	handler: (params: SearchDirectoryParams) => {
		dl: Array<DlEntry>;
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

function setupEditListInterceptors(): void {
	createBrowserSoapAPIInterceptor('GetDistributionList', {
		dl: [
			{
				id: 'dl-1',
				name: 'team@example.com',
				dlm: [{ _content: 'user1@example.com' }],
				a: [{ n: 'zimbraMailStatus', _content: 'enabled' }],
			},
		],
	});
	createBrowserSoapAPIInterceptor('GetDistributionListMembership', { dl: [] });
	createBrowserSoapAPIInterceptor('GetGrants', { grant: [] });
}

describe('DomainMailingList (browser)', () => {
	afterEach(() => {
		resetMockWorker();
	});

	describe('Rendering', () => {
		it('renders the Distribution List title and catalog count', async () => {
			setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);

			await expect
				.element(page.getByRole('heading', { name: 'Distribution List' }))
				.toBeVisible();
			await expect.element(page.getByText('3 distribution lists')).toBeVisible();
		});

		it('renders the Create distribution list button', async () => {
			setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);

			await expect
				.element(page.getByRole('button', { name: 'Create distribution list' }))
				.toBeVisible();
		});

		it('renders the search input', async () => {
			setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);

			await expect
				.element(page.getByLabelText(`I'm looking for this mailing list…`))
				.toBeVisible();
		});
	});

	describe('Table headers', () => {
		it('renders the expected column headers', async () => {
			setupSearchDirectoryInterceptor([]);
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('DisplayName', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Address', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Status', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Dynamic', { exact: true })).toBeVisible();
			await expect.element(page.getByText('GAL', { exact: true })).toBeVisible();
			await expect.element(page.getByText('Description', { exact: true })).toBeVisible();
			await expect.element(page.getByRole('button', { name: /filters/i })).toBeVisible();
		});
	});

	describe('List with data', () => {
		it('displays distribution list names, addresses, status, and descriptions', async () => {
			setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('Team List')).toBeVisible();
			await expect.element(page.getByText('News List')).toBeVisible();
			await expect.element(page.getByText('Support List')).toBeVisible();
			await expect.element(page.getByText('team@example.com')).toBeVisible();
			await expect.element(page.getByText('news@example.com')).toBeVisible();
			await expect.element(page.getByText('Can Receive', { exact: true }).first()).toBeVisible();
			await expect
				.element(page.getByText("Can't Receive", { exact: true }).first())
				.toBeVisible();
			await expect.element(page.getByText('Yes', { exact: true }).first()).toBeVisible();
			await expect.element(page.getByText('No', { exact: true }).first()).toBeVisible();
			await expect.element(page.getByText('Team mailing list')).toBeVisible();
			await expect.element(page.getByText('Newsletter')).toBeVisible();
		});
	});

	describe('Empty state', () => {
		it('shows the empty list message when no distribution lists exist', async () => {
			setupSearchDirectoryInterceptor([], 0);
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('This list is empty.')).toBeVisible();
		});

		it('keeps the search input available when the list is empty', async () => {
			setupSearchDirectoryInterceptor([], 0);
			await setupBrowserTest(<DomainMailingList />);

			const searchInput = page.getByLabelText(`I'm looking for this mailing list…`);
			await expect.element(searchInput).toBeVisible();
			await expect.element(searchInput).not.toHaveAttribute('disabled');
		});
	});

	describe('Search', () => {
		it('allows typing in the search input', async () => {
			setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);

			const searchInput = page.getByLabelText(`I'm looking for this mailing list…`);
			await userEvent.type(searchInput, 'team');
			await expect.element(searchInput).toHaveValue('team');
		});

		it('keeps the header mailing list count unfiltered while search narrows the table', async () => {
			interceptDynamicSearchDirectory((params) => {
				const content = queryContent(params);
				if (content.includes('team')) {
					return {
						dl: [DISTRIBUTION_LISTS[0]],
						searchTotal: 1,
						more: false,
					};
				}
				return {
					dl: DISTRIBUTION_LISTS,
					searchTotal: DISTRIBUTION_LISTS.length,
					more: false,
				};
			});
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('3 distribution lists')).toBeVisible();

			const searchInput = page.getByLabelText(`I'm looking for this mailing list…`);
			await searchInput.fill('team');

			await expect
				.poll(() => page.getByText('news@example.com').elements(), { timeout: 5000 })
				.toHaveLength(0);
			await expect.element(page.getByText('team@example.com')).toBeVisible();
			await expect.element(page.getByText('3 distribution lists')).toBeVisible();
			await expect.element(page.getByText('1 result')).toBeVisible();
		}, 15_000);
	});

	describe('Status filter', () => {
		it('sends the enabled mail status filter in the SearchDirectory query', async () => {
			const calls = interceptDynamicSearchDirectory(() => ({
				dl: [DISTRIBUTION_LISTS[0]],
				searchTotal: 1,
				more: false,
			}));
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('team@example.com')).toBeVisible();

			await page.getByRole('button', { name: /filters/i }).click();
			const filtersDialog = page.getByRole('dialog', { name: 'Filters' });
			await filtersDialog.getByText('Can Receive', { exact: true }).click();
			await filtersDialog.getByRole('button', { name: /^APPLY$/i }).click();

			await expect
				.poll(() =>
					calls.some((call) => queryContent(call).includes('zimbraMailStatus=enabled')),
				)
				.toBe(true);
		});
	});

	describe('API interaction', () => {
		it('sends SearchDirectory with distributionlists type, domain, and admin-group exclusion', async () => {
			const interceptor = setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);
			const params = await interceptor;

			expect(params).toHaveProperty('types', 'distributionlists,dynamicgroups');
			expect(params).toHaveProperty('domain', DOMAIN_NAME);
			expect(String(params.query)).toContain('!(zimbraIsAdminGroup=TRUE)');
		});
	});

	describe('Row interactions', () => {
		it('opens the edit view when a row is clicked', async () => {
			setupSearchDirectoryInterceptor();
			setupEditListInterceptors();
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('team@example.com')).toBeVisible();
			await page.getByText('team@example.com').click();
			await expect.element(page.getByText('GENERAL', { exact: true })).toBeVisible();
		});

		it('opens the edit view from the direct row action', async () => {
			setupSearchDirectoryInterceptor();
			setupEditListInterceptors();
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('Team List')).toBeVisible();
			await page.getByRole('button', { name: /Edit mailing list for Team List/ }).click();
			await expect.element(page.getByText('GENERAL', { exact: true })).toBeVisible();
		});
	});

	describe('Errors', () => {
		it('shows an error state when the list search fails', async () => {
			worker.use(
				http.post('/service/admin/soap/SearchDirectoryRequest', () =>
					HttpResponse.json(
						{ Body: { Fault: { Reason: { Text: 'Search failed' } } } },
						{ status: 500 },
					),
				),
			);
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('Something went wrong')).toBeVisible();
		});
	});

	describe('Pagination and creation', () => {
		it('opens the create wizard when the create button is clicked', async () => {
			setupSearchDirectoryInterceptor();
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('team@example.com')).toBeVisible();
			await page.getByRole('button', { name: 'Create distribution list' }).click();
			await expect.element(page.getByText('New Distribution List')).toBeVisible();
		});

		it('requests the next page when paging forward', async () => {
			const manyLists = Array.from({ length: 15 }, (_, index) =>
				buildDistributionList(`list${index}@example.com`, `dl-${index}`),
			);
			const calls = interceptDynamicSearchDirectory((params) => {
				const offset = params.offset ?? 0;
				return {
					dl: manyLists.slice(offset, offset + 10),
					searchTotal: manyLists.length,
					more: offset + 10 < manyLists.length,
				};
			});
			await setupBrowserTest(<DomainMailingList />);

			await expect.element(page.getByText('list0@example.com')).toBeVisible();
			await page.getByRole('button', { name: 'Next page' }).click();

			await expect.poll(() => calls.some((call) => call.offset === 10)).toBe(true);
		});

		it('keeps the add button disabled until the domain has loaded, then creates in that domain', async () => {
			setupSearchDirectoryInterceptor();
			const getDomain = holdGetDomain(DOMAIN_ID, DOMAIN_NAME);
			await _setupBrowserTest(<DomainMailingList />, {
				queryClient: getQueryClient(),
				withDomainIdRoute: true,
				initialRouterEntry: `/${DOMAIN_ID}`,
			});
			const addButton = page.getByRole('button', { name: 'Create distribution list' });

			await expect.element(addButton).toBeDisabled();

			getDomain.release();
			await expect.element(addButton).toBeEnabled();
			await addButton.click();
			await expect.element(page.getByText(DOMAIN_NAME, { exact: true })).toBeVisible();
		});

		it('keeps the add button disabled while switching to another domain, then creates in the new one', async () => {
			setupSearchDirectoryInterceptor();
			const getOtherDomain = holdGetDomain(OTHER_DOMAIN_ID, OTHER_DOMAIN_NAME);
			await setupBrowserTest(
				<>
					<OpenOtherDomain />
					<DomainMailingList />
				</>,
			);
			const addButton = page.getByRole('button', { name: 'Create distribution list' });
			await expect.element(addButton).toBeEnabled();

			await userEvent.click(page.getByRole('button', { name: 'Open other domain' }));

			await expect.element(addButton).toBeDisabled();
			getOtherDomain.release();
			await expect.element(addButton).toBeEnabled();
			await addButton.click();
			await expect.element(page.getByText(OTHER_DOMAIN_NAME, { exact: true })).toBeVisible();
		});
	});
});
