/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { domainByIdKey } from '@zextras/ui-shared';
import {
  createBrowserAPIInterceptor,
  createBrowserSoapAPIInterceptor,
  getGetInfoResponseMock,
  getQueryClient,
  resetMockWorker,
  setupBrowserTest,
  worker,
} from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { useNavigate } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { DomainPageHeader } from '../domain-page-header';

const DOMAIN_ID = 'domain-1';
const DOMAIN_NAME = 'example.com';
const OTHER_DOMAIN_ID = 'domain-2';
const OTHER_DOMAIN_NAME = 'other.example.com';
const GLOBAL_DOMAINS_PATH = '/manage/domains/global/domains';

function interceptHeaderApis(): void {
  createBrowserSoapAPIInterceptor('GetInfo', getGetInfoResponseMock());
  createBrowserAPIInterceptor('get', '/services/catalog/services', () =>
    HttpResponse.json({ items: [] }),
  );
}

function NavigationTrigger({ to, label }: { to: string; label: string }): React.ReactElement {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(to)}>
      {label}
    </button>
  );
}

describe('DomainPageHeader', () => {
  afterEach(() => {
    resetMockWorker();
  });

  it('shows the domain name crumb and section menu when the domain is resolved', async () => {
    interceptHeaderApis();
    const queryClient = getQueryClient();
    queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), {
      id: DOMAIN_ID,
      name: DOMAIN_NAME,
    });

    await setupBrowserTest(<DomainPageHeader />, {
      initialRouterEntry: `/manage/domains/${DOMAIN_ID}/accounts`,
      queryClient,
    });

    await expect.element(page.getByText('Home').nth(0)).toBeVisible();
    await expect.element(page.getByText(DOMAIN_NAME, { exact: true }).first()).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Show sections' })).toBeVisible();
  });

  it('shows the breadcrumb skeleton while the domain name is unresolved', async () => {
    interceptHeaderApis();
    const queryClient = getQueryClient();

    await setupBrowserTest(<DomainPageHeader />, {
      initialRouterEntry: `/manage/domains/${DOMAIN_ID}/accounts`,
      queryClient,
    });

    // loading -> no crumb labels are rendered (skeleton instead)
    expect(page.getByText(DOMAIN_NAME, { exact: true }).elements()).toHaveLength(0);
    expect(page.getByText('Home').elements()).toHaveLength(0);
  });

  it('shows "Global" instead of the previous domain name after navigating back to the global route', async () => {
    interceptHeaderApis();
    const queryClient = getQueryClient();
    queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), {
      id: DOMAIN_ID,
      name: DOMAIN_NAME,
    });

    await setupBrowserTest(
      <>
        <DomainPageHeader />
        <NavigationTrigger to={GLOBAL_DOMAINS_PATH} label="Go to global domains" />
      </>,
      {
        initialRouterEntry: `/manage/domains/${DOMAIN_ID}/general_settings`,
        queryClient,
      },
    );
    await expect.element(page.getByText(DOMAIN_NAME, { exact: true }).first()).toBeVisible();

    await page.getByRole('button', { name: 'Go to global domains' }).click();

    await expect.element(page.getByText('Global', { exact: true }).first()).toBeVisible();
    expect(page.getByText(DOMAIN_NAME, { exact: true }).elements()).toHaveLength(0);
  });

  describe('while an account is edited', () => {
    const ACCOUNT_ID = 'account-1';
    const ACCOUNT_NAME = 'john@example.com';

    function interceptEditedAccount(): void {
      createBrowserSoapAPIInterceptor('GetAccount', {
        account: [
          {
            id: ACCOUNT_ID,
            name: ACCOUNT_NAME,
            a: [
              { n: 'mail', _content: ACCOUNT_NAME },
              { n: 'zimbraId', _content: ACCOUNT_ID },
              { n: 'zimbraAccountStatus', _content: 'active' },
            ],
          },
        ],
      });
    }

    it('shows the account name instead of the edit and id segments in a domain section', async () => {
      interceptHeaderApis();
      interceptEditedAccount();
      const queryClient = getQueryClient();
      queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), { id: DOMAIN_ID, name: DOMAIN_NAME });

      await setupBrowserTest(<DomainPageHeader />, {
        initialRouterEntry: `/manage/domains/${DOMAIN_ID}/accounts/edit/${ACCOUNT_ID}`,
        queryClient,
      });

      const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect.element(breadcrumb.getByText(ACCOUNT_NAME)).toBeVisible();
      await expect.element(breadcrumb.getByRole('link', { name: 'Accounts' })).toBeVisible();
      expect(breadcrumb.getByText('Edit').elements()).toHaveLength(0);
      expect(breadcrumb.getByText('Account-1').elements()).toHaveLength(0);
    });

    it('keeps the section menu on the section crumb, not on the account crumb', async () => {
      interceptHeaderApis();
      interceptEditedAccount();
      const queryClient = getQueryClient();
      queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), { id: DOMAIN_ID, name: DOMAIN_NAME });

      await setupBrowserTest(<DomainPageHeader />, {
        initialRouterEntry: `/manage/domains/${DOMAIN_ID}/accounts/edit/${ACCOUNT_ID}`,
        queryClient,
      });

      const sectionCrumb = page
        .getByRole('listitem')
        .filter({ has: page.getByRole('link', { name: 'Accounts' }) });
      const accountCrumb = page.getByRole('listitem').filter({ hasText: ACCOUNT_NAME });
      await expect.element(accountCrumb).toBeVisible();
      await expect
        .element(sectionCrumb.getByRole('button', { name: 'Show sections' }))
        .toBeVisible();
      expect(accountCrumb.getByRole('button', { name: 'Show sections' }).elements()).toHaveLength(
        0,
      );
    });

    it('shows the account name instead of the edit and id segments in global administrators', async () => {
      interceptHeaderApis();
      interceptEditedAccount();

      await setupBrowserTest(<DomainPageHeader />, {
        initialRouterEntry: `/manage/domains/global/administrators/edit/${ACCOUNT_ID}`,
      });

      const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect.element(breadcrumb.getByText(ACCOUNT_NAME)).toBeVisible();
      expect(breadcrumb.getByText('Edit').elements()).toHaveLength(0);
      expect(breadcrumb.getByText('Account-1').elements()).toHaveLength(0);
    });

    it('does not show the previous account name while the next account loads', async () => {
      const otherAccountId = 'account-2';
      const otherAccountName = 'jane@example.com';
      const releaseOtherAccount = vi.fn();
      interceptHeaderApis();
      worker.use(
        http.post('/service/admin/soap/GetAccountRequest', async ({ request }) => {
          const { Body } = (await request.json()) as {
            Body: { GetAccountRequest: { account: { _content: string } } };
          };
          const id = Body.GetAccountRequest.account._content;
          if (id === otherAccountId) {
            await vi.waitUntil(() => releaseOtherAccount.mock.calls.length > 0, 10_000);
          }
          const name = id === otherAccountId ? otherAccountName : ACCOUNT_NAME;
          return HttpResponse.json({
            Body: { GetAccountResponse: { account: [{ id, name, a: [] }] } },
          });
        }),
      );
      const queryClient = getQueryClient();
      queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), { id: DOMAIN_ID, name: DOMAIN_NAME });
      const accountsPath = `/manage/domains/${DOMAIN_ID}/accounts`;

      await setupBrowserTest(
        <>
          <DomainPageHeader />
          <NavigationTrigger to={accountsPath} label="Go to the list" />
          <NavigationTrigger to={`${accountsPath}/edit/${otherAccountId}`} label="Open Jane" />
        </>,
        { initialRouterEntry: `${accountsPath}/edit/${ACCOUNT_ID}`, queryClient },
      );
      const breadcrumb = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect.element(breadcrumb.getByText(ACCOUNT_NAME)).toBeVisible();
      await page.getByRole('button', { name: 'Go to the list' }).click();
      await expect.element(breadcrumb.getByText(ACCOUNT_NAME)).not.toBeInTheDocument();

      await page.getByRole('button', { name: 'Open Jane' }).click();

      // Until the account is loaded, its crumb falls back to the id.
      await expect.element(breadcrumb.getByText('Account-2')).toBeVisible();
      expect(breadcrumb.getByText(ACCOUNT_NAME).elements()).toHaveLength(0);

      releaseOtherAccount();
      await expect.element(breadcrumb.getByText(otherAccountName)).toBeVisible();
    });
  });

  it('does not flash the previous domain name when navigating directly between two domains', async () => {
    interceptHeaderApis();
    const queryClient = getQueryClient();
    // The other domain's query has no active observer until navigation, so it
    // must survive the test client's default `gcTime: 0` garbage collection.
    queryClient.setDefaultOptions({ queries: { gcTime: Infinity } });
    queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), {
      id: DOMAIN_ID,
      name: DOMAIN_NAME,
    });
    queryClient.setQueryData(domainByIdKey(OTHER_DOMAIN_ID, 1), {
      id: OTHER_DOMAIN_ID,
      name: OTHER_DOMAIN_NAME,
    });

    await setupBrowserTest(
      <>
        <DomainPageHeader />
        <NavigationTrigger
          to={`/manage/domains/${OTHER_DOMAIN_ID}/general_settings`}
          label="Go to other domain"
        />
      </>,
      {
        initialRouterEntry: `/manage/domains/${DOMAIN_ID}/general_settings`,
        queryClient,
      },
    );
    await expect.element(page.getByText(DOMAIN_NAME, { exact: true }).first()).toBeVisible();

    await page.getByRole('button', { name: 'Go to other domain' }).click();

    await expect.element(page.getByText(OTHER_DOMAIN_NAME, { exact: true }).first()).toBeVisible();
    expect(page.getByText(DOMAIN_NAME, { exact: true }).elements()).toHaveLength(0);
  });
});
