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
import { Link, Route, Routes } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { GENERAL_SECTION } from '../../../constants';
import { EditAccount } from '../edit-account';

const ACCOUNT_ID = 'mock-id';
const ACCOUNT_NAME = 'test-user@example.com';
const NOTIFICATION_URL = `/service/extension/zextras_admin/powerstore/quota/notification/configs/accounts/${ACCOUNT_ID}`;

const OWN_NOTIFICATION = {
  content: {
    subject: 'Your storage is almost full',
    body: 'Write to the IT desk.',
    source: { type: 'ACCOUNT' },
    inherited: { subject: 'Default', body: 'Default', source: { type: 'DEFAULT' } },
  },
  interval: {
    days: 7,
    source: { type: 'DEFAULT' },
    inherited: { days: 7, source: { type: 'DEFAULT' } },
  },
};

const surname = () => page.getByRole('textbox', { name: /^Surname/ });
const displayName = () => page.getByRole('textbox', { name: 'Display Name' });
const password = () => page.getByLabelText(/^Password/);
const repeatPassword = () => page.getByLabelText(/^Repeat Password/);
const notificationSubject = () => page.getByRole('textbox', { name: 'Notification subject' });
const tab = (name: string) => page.getByRole('tab', { name, exact: true });
const notification = (text: string | RegExp) =>
  page.getByRole('region', { name: 'Notifications' }).getByText(text);
const expectNoNotification = () =>
  expect(page.getByRole('region', { name: 'Notifications' }).element().textContent).toBe('');
const dialogs = () => page.getByRole('dialog');

function getAccountResponse(savedDisplayName: string) {
  return {
    account: [
      {
        id: ACCOUNT_ID,
        name: ACCOUNT_NAME,
        a: [
          { n: 'sn', _content: 'User' },
          { n: 'displayName', _content: savedDisplayName },
          { n: 'zimbraId', _content: ACCOUNT_ID },
          { n: 'zimbraCOSId', _content: 'cos-1' },
          { n: 'zimbraAccountStatus', _content: 'active' },
          { n: 'zimbraMailHost', _content: 'mail.example.com' },
        ],
      },
    ],
  };
}

function refuseSoapRequest(api: string, reason: string) {
  return createBrowserAPIInterceptor('post', `/service/admin/soap/${api}Request`, () =>
    HttpResponse.json({
      Body: {
        Fault: { Reason: { Text: reason }, Detail: { Error: { Code: 'service.FAILURE' } } },
      },
    }),
  );
}

async function setupEditor(): Promise<{ onClose: ReturnType<typeof vi.fn<() => void>> }> {
  const onClose = vi.fn<() => void>();
  createBrowserSoapAPIInterceptor('GetAccount', getAccountResponse('Test User'));
  createBrowserSoapAPIInterceptor('SearchDirectory', { cos: [{ name: 'default', id: 'cos-1' }] });
  await createBrowserAPIInterceptor(
    'post',
    '/service/extension/zextras_admin/core/attributes/get',
    () => HttpResponse.json({ attributes: {} }),
  );
  await createBrowserAPIInterceptor(
    'get',
    `/services/storages/admin/quota/accounts/${ACCOUNT_ID}`,
    () =>
      HttpResponse.json({
        total: {
          used: 0,
          computedLimit: { type: 'unlimited', source: 'account' },
          status: 'UNDERQUOTA',
        },
        modules: { mailbox: { used: 0 }, files: { used: 0 }, wsc: { used: 0 } },
      }),
  );
  await createBrowserAPIInterceptor(
    'get',
    '/services/storages/admin/quota/config/domains/domain-id',
    () => HttpResponse.json(null, { status: 404 }),
  );
  await createBrowserAPIInterceptor('get', NOTIFICATION_URL, () =>
    HttpResponse.json(OWN_NOTIFICATION),
  );
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });

  await setupBrowserTest(
    <Routes>
      <Route
        index
        element={
          <>
            <Link to="other">Other section</Link>
            <EditAccount
              account={{ id: ACCOUNT_ID, name: ACCOUNT_NAME }}
              onClose={onClose}
              onSaved={(): void => {}}
              onDeleted={(): void => {}}
              defaultTab={GENERAL_SECTION}
            />
          </>
        }
      />
      <Route path="other" element={<p>Other page</p>} />
    </Routes>,
    { queryClient, withDomainIdRoute: true, initialRouterEntry: '/domain-id' },
  );
  await expect.element(surname()).toHaveValue('User');
  await expect.element(notificationSubject()).toHaveValue(OWN_NOTIFICATION.content.subject);
  return { onClose };
}

const DIALOGS = [
  {
    dialog: 'Save and leave',
    save: async (): Promise<void> => {
      await page.getByRole('link', { name: 'Other section' }).click();
      await page.getByRole('button', { name: 'Save and leave' }).click();
    },
  },
  {
    dialog: 'Save the changes',
    save: async (): Promise<void> => {
      await page.getByRole('button', { name: 'BACK', exact: true }).click();
      await page.getByRole('button', { name: 'Save the changes' }).click();
    },
  },
];

const SERVER_ERRORS = [
  {
    name: 'the account changes',
    refuse: () => refuseSoapRequest('ModifyAccount', 'the server refused the changes'),
    edit: () => userEvent.fill(displayName(), 'Updated Name'),
    message: 'the server refused the changes',
  },
  {
    name: 'the password',
    refuse: () => refuseSoapRequest('SetPassword', 'the server refused the password'),
    edit: async () => {
      await userEvent.fill(password(), 'secret123');
      await userEvent.fill(repeatPassword(), 'secret123');
    },
    message: 'the server refused the password',
  },
  {
    name: 'the quota notification, for lack of permission',
    refuse: () =>
      createBrowserAPIInterceptor(
        'put',
        `${NOTIFICATION_URL}/content`,
        () => new HttpResponse(null, { status: 403 }),
      ),
    edit: () => userEvent.fill(notificationSubject(), 'Updated subject'),
    message: /You do not have permission to change the quota notification settings/,
  },
];

const REFUSED_SAVES = DIALOGS.flatMap((dialog) =>
  SERVER_ERRORS.map((serverError) => ({ ...dialog, ...serverError })),
);

describe('EditAccount unsaved changes dialogs (browser)', () => {
  it('leaves the page after a successful "Save and leave"', async () => {
    const { onClose } = await setupEditor();
    createBrowserSoapAPIInterceptor('ModifyAccount', { account: [{ id: ACCOUNT_ID }] });
    await userEvent.fill(displayName(), 'Updated Name');
    createBrowserSoapAPIInterceptor('GetAccount', getAccountResponse('Updated Name'));

    await page.getByRole('link', { name: 'Other section' }).click();
    await page.getByRole('button', { name: 'Save and leave' }).click();

    await expect.element(notification('Changes have been saved successfully')).toBeVisible();
    await expect.element(page.getByText('Other page')).toBeVisible();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('closes the editor once after a successful "Save the changes"', async () => {
    const { onClose } = await setupEditor();
    createBrowserSoapAPIInterceptor('ModifyAccount', { account: [{ id: ACCOUNT_ID }] });
    await userEvent.fill(displayName(), 'Updated Name');
    createBrowserSoapAPIInterceptor('GetAccount', getAccountResponse('Updated Name'));

    await page.getByRole('button', { name: 'BACK', exact: true }).click();
    await page.getByRole('button', { name: 'Save the changes' }).click();

    await expect.element(notification('Changes have been saved successfully')).toBeVisible();
    await expect.poll(() => onClose.mock.calls.length).toBe(1);
  });

  it('closes the editor once after "Save the changes" moves the account to another domain', async () => {
    const { onClose } = await setupEditor();
    createBrowserSoapAPIInterceptor('RenameAccount', {
      account: [{ id: ACCOUNT_ID, name: 'test-user@other.com' }],
    });
    await createBrowserAPIInterceptor('post', '/service/admin/soap/SearchDirectoryRequest', () =>
      HttpResponse.json({
        Body: {
          SearchDirectoryResponse: {
            cos: [{ name: 'default', id: 'cos-1' }],
            domain: [{ name: 'other.com', id: 'other-domain-id' }],
            searchTotal: 1,
          },
        },
      }),
    );
    const domainField = page.getByRole('combobox', { name: /domain/i }).first();
    await userEvent.fill(domainField, 'other');
    await domainField.click();
    await page.getByRole('option', { name: 'other.com' }).click();

    await page.getByRole('button', { name: 'BACK', exact: true }).click();
    await page.getByRole('button', { name: 'Save the changes' }).click();

    await expect.element(notification('Changes have been saved successfully')).toBeVisible();
    await expect.poll(() => onClose.mock.calls.length).toBe(1);
    await expect.element(dialogs()).not.toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each(DIALOGS)(
    'stays and focuses the invalid field on another tab after "$dialog"',
    async ({ save }) => {
      const { onClose } = await setupEditor();
      await userEvent.clear(surname());
      await tab('PROFILE').click();
      await expect.element(surname()).not.toBeInTheDocument();

      await save();

      await expect.element(dialogs()).not.toBeInTheDocument();
      await expect.element(tab('GENERAL')).toHaveAttribute('aria-selected', 'true');
      await expect.element(surname()).toHaveAttribute('aria-invalid', 'true');
      await expect.element(surname()).toHaveAccessibleDescription('Surname is required');
      await expect.element(surname()).toHaveFocus();
      expectNoNotification();
      expect(onClose).not.toHaveBeenCalled();
    },
  );

  it.each(REFUSED_SAVES)(
    'stays after "$dialog" when the server refuses $name',
    async ({ save, refuse, edit, message }) => {
      const { onClose } = await setupEditor();
      await refuse();
      await edit();

      await save();

      await expect.element(notification(message)).toBeVisible();
      await expect.element(dialogs()).not.toBeInTheDocument();
      await expect.element(page.getByRole('button', { name: 'Save', exact: true })).toBeVisible();
      expect(onClose).not.toHaveBeenCalled();
    },
  );
});
