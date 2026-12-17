/*
 * SPDX-FileCopyrightText: 2025 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  advancedSupportedApiForBrowser,
  createBrowserAPIInterceptor,
  createBrowserSoapAPIInterceptor,
  createBrowserZextrasActionInterceptor,
  getGetInfoResponseMock,
  getQueryClient,
  LocationDisplay,
  registerAppRoute,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { HttpResponse } from 'msw';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { ACCOUNTS, DASHBOARD, DISTRIBUTION_LIST, DOMAINS_ROUTE_ID } from '../../constants';
import { AppView } from '../app-view';

describe('AppView', () => {
  let queryClient: ReturnType<typeof getQueryClient>;

  beforeEach(async () => {
    queryClient = getQueryClient();
  });

  type SetupOptions = {
    // Domains returned by SearchDirectory, i.e. the ones the admin has rights on.
    visibleDomains?: Array<{ id: string; name: string }>;
    // GetDomain on the admin's own domain is rejected (no rights on it).
    getDomainDenied?: boolean;
  };

  async function setupAppViewTest(
    initialRoute?: string,
    extra?: ReactElement,
    { visibleDomains = [{ id: 'domain-1', name: 'example.com' }], getDomainDenied }: SetupOptions = {},
  ) {
    // Register peer-app routes so buildPath() resolves prefixed paths.
    registerAppRoute(DOMAINS_ROUTE_ID, 'manage');
    registerAppRoute('storage', 'manage');
    registerAppRoute('notifications', 'logandqueues');

    // Setup API interceptors
    const getInfoInterceptor = createBrowserSoapAPIInterceptor('GetInfo', getGetInfoResponseMock());
    createBrowserSoapAPIInterceptor('GetAllEffectiveRights', {
      grantee: { id: 'test-id', name: 'admin@test.com' },
      target: [],
    });
    createBrowserSoapAPIInterceptor('GetAllServers', {
      server: [
        {
          id: 'server-1',
          name: 'mailstore1.test.com',
          a: [
            { n: 'zimbraServiceHostname', _content: 'mailstore1.test.com' },
            { n: 'description', _content: 'Primary mailstore' },
          ],
        },
      ],
    });
    // useDomainInformation reads `response.domain[0]`, so the mock must return an array.
    if (getDomainDenied) {
      await createBrowserAPIInterceptor('post', '/service/admin/soap/GetDomainRequest', () =>
        HttpResponse.json({
          Body: {
            Fault: {
              Reason: { Text: 'permission denied' },
              Detail: { Error: { Code: 'service.PERM_DENIED' } },
            },
          },
        }),
      );
    } else {
      createBrowserSoapAPIInterceptor('GetDomain', {
        domain: [
          {
            id: 'domain-1',
            name: 'example.com',
            a: [{ n: 'zimbraDomainName', _content: 'example.com' }],
          },
        ],
      });
    }
    await createBrowserAPIInterceptor('get', '/.version', () => HttpResponse.text('24.5.0'));
    createBrowserSoapAPIInterceptor('SearchDirectory', {
      domain: visibleDomains,
      more: false,
      searchTotal: visibleDomains.length,
    });
    createBrowserZextrasActionInterceptor('getAllNotifications', () =>
      HttpResponse.json({
        Body: {
          response: {
            content: JSON.stringify({ ok: true, response: { notifications: [] } }),
          },
        },
      }),
    );

    await setupBrowserTest(
      <>
        <AppView />
        {extra}
      </>,
      {
        initialRouterEntry: initialRoute || `/${DASHBOARD}`,
        queryClient,
      },
    );

    await getInfoInterceptor;
  }

  it('renders BreadCrumb', async () => {
    await setupAppViewTest();
    await expect.element(page.getByText('Home').nth(0)).toBeVisible();
  });

  it('exposes each quick access card as a region named by its operation', async () => {
    await setupAppViewTest();

    for (const name of ['Accounts', 'Distribution List']) {
      await expect
        .element(
          page.getByRole('region', { name, exact: true }).getByRole('button', { name: /Open/ }),
        )
        .toBeVisible();
    }
  });

  it('renders Welcome section with username', async () => {
    await setupAppViewTest();
    await expect.element(page.getByText(/Welcome/i)).toBeVisible();
    await expect.element(page.getByText('test')).toBeVisible();
  });

  it('renders Community Edition in non-advanced mode', async () => {
    await setupAppViewTest();
    await expect.element(page.getByText('Community Edition!')).toBeVisible();
  });

  it('renders Quick Access section with all elements', async () => {
    await setupAppViewTest();
    // Section title and icon
    await expect.element(page.getByText(/Quick Access/i)).toBeVisible();
    await expect.element(page.getByRole('img', { name: 'Quick Access' })).toBeVisible();

    // Accounts card
    await expect.element(page.getByText(/Accounts/i)).toBeVisible();
    await expect.element(page.getByRole('img', { name: 'Accounts' })).toBeVisible();

    // Distribution List card
    await expect.element(page.getByText(/Distribution List/i)).toBeVisible();
    await expect.element(page.getByRole('img', { name: 'Distribution List' })).toBeVisible();

    // Domain labels (at least 1)
    await expect.poll(() => page.getByText(/Domains/i).elements().length).toBeGreaterThanOrEqual(1);

    // Open labels (at least 2)
    await expect.poll(() => page.getByText(/^Open$/i).elements().length).toBeGreaterThanOrEqual(2);
  });

  async function setupAdvancedTest() {
    await advancedSupportedApiForBrowser.withAdvancedSupported();

    // Grant server rights
    queryClient.setQueryData(
      ['effective-rights', 'test@example.com'],
      [
        {
          type: 'config',
          all: [{ setAttrs: [{ all: true }], getAttrs: [{ all: true }] }],
        },
        {
          type: 'server',
          all: [{ right: [{ n: 'listServer' }] }],
        },
      ],
    );

    await setupAppViewTest();
  }

  describe('Advanced mode sections', () => {
    it('hides Community Edition in advanced mode', async () => {
      await setupAdvancedTest();
      // Wait for advanced mode to take effect (Notifications section is advanced-only),
      // so the Community Edition text has had time to unmount.
      await expect.element(page.getByText(/Your Notifications/i)).toBeVisible();
      expect(page.getByText('Community Edition!').elements()).toHaveLength(0);
    });

    it('renders Notifications section with all elements', async () => {
      await setupAdvancedTest();

      // Bell icon and title
      await expect.element(page.getByRole('img', { name: 'Notifications' })).toBeVisible();
      await expect.element(page.getByText(/Your Notifications/i)).toBeVisible();

      // Go to notification button
      await expect.element(page.getByText(/Go to notification/i)).toBeVisible();

      // Notification tabs
      await expect.element(page.getByText(/ALL/i)).toBeVisible();
      await expect.element(page.getByText(/INFORMATION/i)).toBeVisible();
      await expect.element(page.getByText(/WARNING/i)).toBeVisible();
      await expect.element(page.getByText(/ERROR/i)).toBeVisible();

      // Table headers (exact: advanced mode also renders "Server name" and the servers list link)
      await expect.element(page.getByText('Server', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Date', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Type', { exact: true })).toBeVisible();
    });
  });

  describe('navigation', () => {
    it('navigates to the domain accounts route when the Accounts quick access is opened', async () => {
      await setupAppViewTest(undefined, <LocationDisplay />);

      // Wait for the domain info to load (Quick Access shows the domain name).
      await expect.element(page.getByText(/Quick Access to example\.com/i)).toBeVisible();

      await page.getByText('Open').first().click();

      await expect
        .element(page.getByRole('status', { name: 'location' }))
        .toHaveTextContent(`/manage/${DOMAINS_ROUTE_ID}/domain-1/${ACCOUNTS}`);
    });

    it('navigates to the distribution list route when the Distribution List quick access is opened', async () => {
      await setupAppViewTest(undefined, <LocationDisplay />);

      await expect.element(page.getByText(/Quick Access to example\.com/i)).toBeVisible();
      await expect.element(page.getByText('Open').nth(1)).toBeVisible();

      await page.getByText('Open').nth(1).click();

      await expect
        .element(page.getByRole('status', { name: 'location' }))
        .toHaveTextContent(`/manage/${DOMAINS_ROUTE_ID}/domain-1/${DISTRIBUTION_LIST}`);
    });

    it('redirects to the domain list when the own domain is not among the accessible domains', async () => {
      await setupAppViewTest(undefined, <LocationDisplay />, {
        visibleDomains: [{ id: 'domain-2', name: 'other.com' }],
      });
      await expect.element(page.getByText(/Quick Access to example\.com/i)).toBeVisible();

      await page.getByText('Open').first().click();

      await expect
        .element(page.getByRole('status', { name: 'location' }))
        .toHaveTextContent(`/manage/${DOMAINS_ROUTE_ID}/global/domains`);
    });

    it('redirects to the domain list when the own domain cannot be read', async () => {
      await setupAppViewTest(undefined, <LocationDisplay />, { getDomainDenied: true });

      // GetDomain is retried with backoff before settling as an error; clicks are ignored
      // until then, so keep clicking until the navigation happens.
      await expect
        .poll(
          async () => {
            await page.getByText('Open').first().click();
            return page.getByRole('status', { name: 'location' }).element().textContent;
          },
          { timeout: 9000, interval: 500 },
        )
        .toContain(`/manage/${DOMAINS_ROUTE_ID}/global/domains`);
    });
  });
});
