/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  createBrowserAPIInterceptor,
  createBrowserSoapAPIInterceptor,
  getQueryClient,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { domainQueryKeys } from '../../../services/domain-query-keys';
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
    await expect.element(page.getByRole('button', { name: 'BACK', exact: true })).toBeVisible();
  });

  it('exposes the editor as a region named after the account, holding its tabs', async () => {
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

    const editor = page.getByRole('region', { name: ACCOUNT_NAME, exact: true });
    await expect.element(editor).toBeVisible();
    await expect.element(editor.getByRole('tablist')).toBeVisible();
    await expect.element(editor.getByRole('button', { name: 'BACK', exact: true })).toBeVisible();
  });

  describe('the BACK button', () => {
    async function renderEditor(onClose = vi.fn()): Promise<void> {
      interceptExistingAccount();
      await setupBrowserTest(
        <AccountEditPage
          accountId={ACCOUNT_ID}
          onClose={onClose}
          onSaved={vi.fn()}
          onDeleted={vi.fn()}
        />,
        { withDomainIdRoute: true, initialRouterEntry: '/domain-1' },
      );
      await expect.element(page.getByRole('heading', { name: ACCOUNT_NAME })).toBeVisible();
    }

    it('goes back to the list when clicked', async () => {
      const onClose = vi.fn();
      await renderEditor(onClose);

      await page.getByRole('button', { name: 'BACK', exact: true }).click();

      await expect.poll(() => onClose.mock.calls.length).toBe(1);
    });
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

  it('stays open with the unsaved changes when reloading the account fails', async () => {
    interceptExistingAccount();
    const onClose = vi.fn();
    const queryClient = getQueryClient();
    const accountQueryKey = domainQueryKeys.accountDetail(ACCOUNT_ID);
    await setupBrowserTest(
      <AccountEditPage
        accountId={ACCOUNT_ID}
        onClose={onClose}
        onSaved={vi.fn()}
        onDeleted={vi.fn()}
      />,
      { withDomainIdRoute: true, initialRouterEntry: '/domain-1', queryClient },
    );
    const displayName = page.getByRole('textbox', { name: 'Display Name' });
    await expect.element(displayName).toHaveValue('John Doe');
    await userEvent.fill(displayName, 'Unsaved name');

    await createBrowserAPIInterceptor('post', '/service/admin/soap/GetAccountRequest', () =>
      HttpResponse.error(),
    );
    void queryClient.invalidateQueries({ queryKey: accountQueryKey });
    // The failed reload is retried once, a second later, before the query gives up.
    await expect
      .poll(() => queryClient.getQueryState(accountQueryKey)?.status, { timeout: 5_000 })
      .toBe('error');

    await expect.element(displayName).toHaveValue('Unsaved name');
    await expect.element(page.getByRole('button', { name: 'Save' })).toBeVisible();
    expect(page.getByText('The account could not be found.').elements()).toHaveLength(0);
    expect(onClose).not.toHaveBeenCalled();
  });

  describe('inside the content area', () => {
    // Mirrors the domains content panel: a column flex box, offset from the page edges by the
    // header and sidebar, that clips what does not fit.
    function contentAreaStyle(height: string, centered = false): React.CSSProperties {
      return {
        display: 'flex',
        flexDirection: 'column',
        // The global sections sit in a Container with its default centered alignment.
        ...(centered ? { justifyContent: 'center', alignItems: 'center' } : {}),
        width: '700px',
        height,
        margin: '120px 0 0 300px',
        overflow: 'hidden',
      };
    }

    async function renderInContentArea(
      height = 'calc(100vh - 200px)',
      centered = false,
    ): Promise<HTMLElement> {
      interceptExistingAccount();
      await setupBrowserTest(
        <section aria-label="Content area" style={contentAreaStyle(height, centered)}>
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

    it('keeps the title and the BACK button inside the content area', async () => {
      const area = (await renderInContentArea()).getBoundingClientRect();

      const title = page.getByRole('heading', { name: ACCOUNT_NAME }).element();
      const back = page.getByRole('button', { name: 'BACK', exact: true }).element();

      expect(isWithin(title.getBoundingClientRect(), area)).toBe(true);
      expect(isWithin(back.getBoundingClientRect(), area)).toBe(true);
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

    it('fills a content area that centers its children, so it stays at the top on every tab', async () => {
      // Taller than the editor's content: a centered editor that does not fill the area would
      // move up and down as tabs of different length are shown.
      const area = (await renderInContentArea('1600px', true)).getBoundingClientRect();
      // A short tab: far shorter than the content area.
      await page.getByRole('tab', { name: 'ADMINISTRATION' }).click();
      await expect
        .element(page.getByRole('tab', { name: 'ADMINISTRATION' }))
        .toHaveAttribute('aria-selected', 'true');

      const editor = page
        .getByRole('region', { name: ACCOUNT_NAME, exact: true })
        .element()
        .getBoundingClientRect();

      expect(editor.top).toBe(area.top);
      expect(editor.height).toBe(area.height);
    });
  });
});
