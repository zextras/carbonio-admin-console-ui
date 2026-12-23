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
});
