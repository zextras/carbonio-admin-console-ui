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
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { GENERAL_SECTION } from '../../../constants';
import { EditAccount } from '../edit-account';

const ACCOUNT_ID = 'mock-id';
const ACCOUNT_NAME = 'test-user@example.com';

const displayName = () => page.getByRole('textbox', { name: 'Display Name' });
const password = () => page.getByLabelText(/^Password/);
const repeatPassword = () => page.getByLabelText(/^Repeat Password/);
const saveButton = () => page.getByRole('button', { name: 'Save', exact: true });
const deleteButton = () => page.getByRole('button', { name: 'DELETE USER PASSWORD FROM THE LDAP' });
const notification = (text: string) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text);

type SavedAccount = { displayName?: string; hasPassword: boolean };

function serveAccount({ displayName: name = 'Test User', hasPassword }: SavedAccount): void {
  createBrowserSoapAPIInterceptor('GetAccount', {
    account: [
      {
        id: ACCOUNT_ID,
        name: ACCOUNT_NAME,
        a: [
          { n: 'sn', _content: 'User' },
          { n: 'displayName', _content: name },
          { n: 'zimbraCOSId', _content: 'cos-1' },
          { n: 'zimbraAccountStatus', _content: 'active' },
          ...(hasPassword ? [{ n: 'userPassword', _content: 'VALUE-BLOCKED' }] : []),
        ],
      },
    ],
  });
}

type Interceptor = Awaited<ReturnType<typeof createBrowserAPIInterceptor>>;

async function modifyAccountCalls(interceptor: Interceptor) {
  const payload = (await interceptor.getLastRequest().clone().json()) as {
    Body: { ModifyAccountRequest: { a: Array<{ n: string; _content: string }> } };
  };
  return { count: interceptor.getCalledTimes(), last: payload.Body.ModifyAccountRequest.a };
}

async function setupEditor({ canDeletePassword }: { canDeletePassword: boolean }) {
  serveAccount({ hasPassword: true });
  createBrowserSoapAPIInterceptor('SearchDirectory', { cos: [{ name: 'default', id: 'cos-1' }] });
  createBrowserSoapAPIInterceptor('CheckRight', { allow: canDeletePassword });
  const modifyAccount = await createBrowserAPIInterceptor(
    'post',
    '/service/admin/soap/ModifyAccountRequest',
    () => HttpResponse.json({ Body: { ModifyAccountResponse: { account: [{}] } } }),
  );
  const setPassword = await createBrowserAPIInterceptor(
    'post',
    '/service/admin/soap/SetPasswordRequest',
    () => HttpResponse.json({ Body: { SetPasswordResponse: {} } }),
  );
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: false });

  await setupBrowserTest(
    <EditAccount
      account={{ id: ACCOUNT_ID, name: ACCOUNT_NAME }}
      onClose={(): void => {}}
      onSaved={(): void => {}}
      onDeleted={(): void => {}}
      defaultTab={GENERAL_SECTION}
    />,
    { queryClient, withDomainIdRoute: true, initialRouterEntry: '/domain-id' },
  );
  await expect.element(password()).toHaveValue('******');
  return { modifyAccount, setPassword };
}

async function deletePassword(): Promise<void> {
  await deleteButton().click();
  serveAccount({ hasPassword: false });
  await page.getByRole('button', { name: 'Yes, delete it' }).click();
  await expect.element(notification('User password deleted successfully')).toBeVisible();
  await expect.element(password()).toHaveValue('');
}

describe('EditAccount password (browser)', () => {
  it.each([
    {
      name: 'an admin who can delete the password',
      canDeletePassword: true,
      message: 'The password cannot be empty. To remove it, use the delete password button.',
    },
    {
      name: 'an admin who cannot delete the password',
      canDeletePassword: false,
      message: 'The password cannot be empty',
    },
  ])('refuses an emptied password for $name', async ({ canDeletePassword, message }) => {
    const { modifyAccount, setPassword } = await setupEditor({ canDeletePassword });
    await (canDeletePassword
      ? expect.element(deleteButton()).toBeVisible()
      : expect.element(deleteButton()).not.toBeInTheDocument());

    await userEvent.clear(password());
    await userEvent.clear(repeatPassword());
    await saveButton().click();

    await expect.element(notification(message)).toBeVisible();
    await expect.element(password()).toHaveAccessibleDescription(message);
    await expect.element(password()).toHaveFocus();
    expect(modifyAccount.getCalledTimes()).toBe(0);
    expect(setPassword.getCalledTimes()).toBe(0);
  });

  it('saves only the other changes after the password was deleted', async () => {
    const { modifyAccount } = await setupEditor({ canDeletePassword: true });
    await deletePassword();

    await userEvent.fill(displayName(), 'Updated Name');
    serveAccount({ displayName: 'Updated Name', hasPassword: false });
    await saveButton().click();

    await expect.element(notification('Changes have been saved successfully')).toBeVisible();
    await expect.element(saveButton()).not.toBeInTheDocument();
    expect(await modifyAccountCalls(modifyAccount)).toEqual({
      count: 2,
      last: [{ n: 'displayName', _content: 'Updated Name' }],
    });
  });

  it('does not delete a new password set after the old one was deleted', async () => {
    const { modifyAccount, setPassword } = await setupEditor({ canDeletePassword: true });
    await deletePassword();

    await userEvent.fill(password(), 'secret123');
    await userEvent.fill(repeatPassword(), 'secret123');
    serveAccount({ hasPassword: true });
    await saveButton().click();

    await expect.element(saveButton()).not.toBeInTheDocument();
    expect(setPassword.getCalledTimes()).toBe(1);
    expect(await modifyAccountCalls(modifyAccount)).toEqual({
      count: 1,
      last: [{ n: 'userPassword', _content: '' }],
    });
    await expect.element(notification('User password set successfully')).toBeVisible();
  });
});
