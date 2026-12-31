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
const expectNoNotification = () =>
  expect(page.getByRole('region', { name: 'Notifications' }).element().textContent).toBe('');

type SavedAccount = { displayName?: string; hasPassword: boolean; minLength?: string };

function serveAccount({
  displayName: name = 'Test User',
  hasPassword,
  minLength,
}: SavedAccount): void {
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
          ...(minLength ? [{ n: 'zimbraPasswordMinLength', _content: minLength }] : []),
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

type EditorOptions = { canDeletePassword?: boolean; minLength?: string };

async function setupEditor({ canDeletePassword = false, minLength }: EditorOptions) {
  serveAccount({ hasPassword: true, minLength });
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

async function changePassword(value: string): Promise<void> {
  await userEvent.fill(password(), value);
  await userEvent.fill(repeatPassword(), value);
  await saveButton().click();
}

describe('EditAccount password (browser)', () => {
  it('refuses a password shorter than the minimum of the account and says what it is', async () => {
    const message = 'The password must have at least 8 characters';
    const { setPassword } = await setupEditor({ minLength: '8' });

    await changePassword('1234567');

    await expect.element(password()).toHaveAccessibleDescription(message);
    await expect.element(password()).toHaveFocus();
    expectNoNotification();
    expect(setPassword.getCalledTimes()).toBe(0);
  });

  it.each([
    { name: 'as long as the minimum of the account', minLength: '8', value: '12345678' },
    { name: 'of 3 characters when the account has no minimum', minLength: undefined, value: 'abc' },
  ])('saves a password $name', async ({ minLength, value }) => {
    const { setPassword } = await setupEditor({ minLength });

    await changePassword(value);

    await expect.element(notification('User password set successfully')).toBeVisible();
    await expect.element(saveButton()).not.toBeInTheDocument();
    expect(setPassword.getCalledTimes()).toBe(1);
  });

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

    await expect.element(password()).toHaveAccessibleDescription(message);
    await expect.element(password()).toHaveFocus();
    expectNoNotification();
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

    serveAccount({ hasPassword: true });
    await changePassword('secret123');

    await expect.element(saveButton()).not.toBeInTheDocument();
    expect(setPassword.getCalledTimes()).toBe(1);
    expect(await modifyAccountCalls(modifyAccount)).toEqual({
      count: 1,
      last: [{ n: 'userPassword', _content: '' }],
    });
    await expect.element(notification('User password set successfully')).toBeVisible();
  });
});
