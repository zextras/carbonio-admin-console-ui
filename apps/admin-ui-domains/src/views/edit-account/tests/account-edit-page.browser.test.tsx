/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  createBrowserAPIInterceptor,
  createBrowserSoapAPIInterceptor,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { AccountEditPage } from '../account-edit-page';

const ACCOUNT_ID = 'account-1';
const ACCOUNT_NAME = 'john@example.com';

function interceptExistingAccount(): void {
  createBrowserSoapAPIInterceptor('GetAccount', {
    account: [
      {
        id: ACCOUNT_ID,
        name: ACCOUNT_NAME,
        a: [
          { n: 'mail', _content: ACCOUNT_NAME },
          { n: 'displayName', _content: 'John Doe' },
          { n: 'zimbraId', _content: ACCOUNT_ID },
          { n: 'zimbraCOSId', _content: 'cos-1' },
          { n: 'zimbraAccountStatus', _content: 'active' },
          { n: 'zimbraIsAdminAccount', _content: 'FALSE' },
          { n: 'zimbraIsDelegatedAdminAccount', _content: 'FALSE' },
          { n: 'zimbraIsSystemAccount', _content: 'FALSE' },
          { n: 'zimbraIsExternalVirtualAccount', _content: 'FALSE' },
        ],
      },
    ],
  });
  createBrowserSoapAPIInterceptor('GetAccountMembership', { dl: [] });
  createBrowserSoapAPIInterceptor('GetGrants', {});
}

function interceptMissingAccount(): void {
  createBrowserAPIInterceptor('post', '/service/admin/soap/GetAccountRequest', () =>
    HttpResponse.json({
      Body: {
        Fault: {
          Reason: { Text: `no such account: ${ACCOUNT_ID}` },
          Detail: { Error: { Code: 'account.NO_SUCH_ACCOUNT' } },
        },
      },
    }),
  );
}

describe('AccountEditPage', () => {
  it('opens the editor for an account known only by its id', async () => {
    interceptExistingAccount();

    await setupBrowserTest(
      <AccountEditPage
        accountId={ACCOUNT_ID}
        onClose={vi.fn()}
        onSaved={vi.fn()}
        onDeleted={vi.fn()}
      />,
      { withDomainIdRoute: true, initialRouterEntry: '/domain-1' },
    );

    await expect.element(page.getByRole('heading', { name: ACCOUNT_NAME })).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  it('tells the user and closes when the account does not exist', async () => {
    interceptMissingAccount();
    const onClose = vi.fn();

    await setupBrowserTest(
      <AccountEditPage
        accountId={ACCOUNT_ID}
        onClose={onClose}
        onSaved={vi.fn()}
        onDeleted={vi.fn()}
      />,
      { withDomainIdRoute: true, initialRouterEntry: '/domain-1' },
    );

    await expect.element(page.getByText('The account could not be found.')).toBeVisible();
    await expect.poll(() => onClose.mock.calls.length).toBe(1);
    expect(page.getByRole('heading', { name: ACCOUNT_NAME }).elements()).toHaveLength(0);
  });

  describe('inside the content area', () => {
    // Mirrors the domains content panel: a column flex box, offset from the page edges by the
    // header and sidebar, that clips what does not fit.
    function contentAreaStyle(height: string): React.CSSProperties {
      return {
        display: 'flex',
        flexDirection: 'column',
        width: '700px',
        height,
        margin: '120px 0 0 300px',
        overflow: 'hidden',
      };
    }

    async function renderInContentArea(height = 'calc(100vh - 200px)'): Promise<HTMLElement> {
      interceptExistingAccount();
      await setupBrowserTest(
        <section aria-label="Content area" style={contentAreaStyle(height)}>
          <AccountEditPage
            accountId={ACCOUNT_ID}
            onClose={vi.fn()}
            onSaved={vi.fn()}
            onDeleted={vi.fn()}
          />
        </section>,
        { withDomainIdRoute: true, initialRouterEntry: '/domain-1' },
      );
      await expect.element(page.getByRole('heading', { name: ACCOUNT_NAME })).toBeVisible();
      return page.getByRole('region', { name: 'Content area' }).element() as HTMLElement;
    }

    function isWithin(inner: DOMRect, outer: DOMRect): boolean {
      return (
        inner.left >= outer.left &&
        inner.right <= outer.right &&
        inner.top >= outer.top &&
        inner.bottom <= outer.bottom
      );
    }

    it('keeps the title and the Close button inside the content area', async () => {
      const area = (await renderInContentArea()).getBoundingClientRect();

      const title = page.getByRole('heading', { name: ACCOUNT_NAME }).element();
      const close = page.getByRole('button', { name: 'Close' }).element();

      expect(isWithin(title.getBoundingClientRect(), area)).toBe(true);
      expect(isWithin(close.getBoundingClientRect(), area)).toBe(true);
    });

    function scrollContainerOf(element: HTMLElement | null): HTMLElement | null {
      if (!element) return null;
      const { overflowY } = getComputedStyle(element);
      return overflowY === 'auto' || overflowY === 'scroll'
        ? element
        : scrollContainerOf(element.parentElement);
    }

    it('lets the tab content scroll within the content area, so its end is reachable', async () => {
      const area = (await renderInContentArea()).getBoundingClientRect();
      const description = page.getByLabelText('Description');
      await expect.element(description).toBeInTheDocument();

      const tabContent = scrollContainerOf(description.element() as HTMLElement);

      expect(tabContent).not.toBeNull();
      expect(tabContent?.getBoundingClientRect().bottom).toBeLessThanOrEqual(area.bottom);
    });

    it('keeps the header height when switching between tabs of different length', async () => {
      // Tall enough that tabs overflow by different amounts: a shrinkable header would be
      // squeezed differently on each tab (very short areas squeeze it to its minimum on all).
      await renderInContentArea('800px');
      const tabBarTop = () =>
        page.getByText('GENERAL', { exact: true }).element().getBoundingClientRect().top;
      await expect.element(page.getByLabelText('Description')).toBeInTheDocument();
      const generalTabBarTop = tabBarTop();

      await page.getByText('PROFILE', { exact: true }).click();
      await expect.element(page.getByLabelText('Fax Number')).toBeInTheDocument();

      expect(tabBarTop()).toBe(generalTabBarTop);
    });
  });
});
