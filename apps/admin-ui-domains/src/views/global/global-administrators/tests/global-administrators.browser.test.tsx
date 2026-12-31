/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useContextBridge } from '@zextras/ui-shared';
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
      await expect.element(page.getByText('DelegatedAdmin', { exact: true }).first()).toBeVisible();
    });

    it('should show domain extracted from account name', async () => {
      setupSearchDirectoryInterceptor();

      setupBrowserTest(<GlobalAdministrators />);

      await expect.element(page.getByText('example.com', { exact: true }).first()).toBeVisible();
      await expect.element(page.getByText('corp.com', { exact: true })).toBeVisible();
    });

    it('should show account descriptions', async () => {
      setupSearchDirectoryInterceptor();

      setupBrowserTest(<GlobalAdministrators />);

      await expect.element(page.getByText('Global admin account')).toBeVisible();
      await expect.element(page.getByText('Delegated admin account').first()).toBeVisible();
    });
  });

  describe('Empty state', () => {
    it('should show empty state when no admin accounts exist', async () => {
      setupSearchDirectoryInterceptor([]);

      setupBrowserTest(<GlobalAdministrators />);

      await expect.element(page.getByText('This list is empty.')).toBeVisible();
    });

    it('should show help text in empty state', async () => {
      setupSearchDirectoryInterceptor([]);

      setupBrowserTest(<GlobalAdministrators />);

      await expect.element(page.getByText(/You can create a new Account/)).toBeVisible();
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
    const adminsTable = () => page.getByRole('table', { name: 'Administrators', exact: true });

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
      await expect.element(page.getByRole('heading', { name: 'admin1@example.com' })).toBeVisible();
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

    it('should open the edit-account view from the direct edit row action', async () => {
      setupSearchDirectoryInterceptor();
      interceptEditedAccount();

      await setupBrowserTest(<GlobalAdministrators />, { initialRouterEntry: LIST_PATH });

      await expect.element(page.getByText('admin@example.com')).toBeVisible();
      await page.getByRole('button', { name: /Edit account for admin@example.com/ }).click();

      await expect.element(editorHeading()).toBeVisible();
      await expect.poll(currentPath).toBe(`${LIST_PATH}/edit/acc-admin-1`);
      expect(page.getByRole('dialog').elements()).toHaveLength(0);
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

    it('should search administrators with the typed text and the admin type clause', async () => {
      const calls = interceptDynamicSearchDirectory(() => ({
        account: ADMIN_ACCOUNTS,
        searchTotal: ADMIN_ACCOUNTS.length,
        more: false,
      }));

      await setupBrowserTest(<GlobalAdministrators />);
      await expect.element(page.getByText('admin@example.com')).toBeVisible();

      const searchInput = page.getByLabelText(`I'm looking for this account…`);
      await userEvent.type(searchInput, 'admin');

      await expect
        .poll(() =>
          calls.some((call) => {
            const query = queryContent(call);
            return (
              query.includes('mail=*admin*') &&
              query.includes('zimbraIsAdminAccount=TRUE') &&
              query.includes('zimbraIsDelegatedAdminAccount=TRUE')
            );
          }),
        )
        .toBe(true);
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

  describe('Table width', () => {
    function widthOption(name: 'Standard' | 'Full width') {
      return page.getByRole('radiogroup', { name: 'Width' }).getByRole('radio', { name });
    }

    it('remembers the Full width choice when the page is opened again', async () => {
      setupSearchDirectoryInterceptor();
      const firstVisit = await setupBrowserTest(<GlobalAdministrators />);
      await expect.element(page.getByText('admin@example.com')).toBeVisible();
      await page.getByRole('button', { name: 'Customize' }).click();
      await expect.element(widthOption('Standard')).toBeChecked();

      await widthOption('Full width').click();
      await expect.element(widthOption('Full width')).toBeChecked();
      await firstVisit.unmount();

      await setupBrowserTest(<GlobalAdministrators />);
      await expect.element(page.getByText('admin@example.com')).toBeVisible();
      await page.getByRole('button', { name: 'Customize' }).click();
      await expect.element(widthOption('Full width')).toBeChecked();

      // Back to the default, so the choice does not leak into later tests.
      await widthOption('Standard').click();
      await expect.element(widthOption('Standard')).toBeChecked();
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
