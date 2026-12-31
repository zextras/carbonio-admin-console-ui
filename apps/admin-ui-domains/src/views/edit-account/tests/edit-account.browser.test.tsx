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
  useDarkScheme,
} from 'admin-ui-test-utils';
import { HttpResponse } from 'msw';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { GENERAL_SECTION, SECURITY } from '../../../constants';
import type { GetAccountQuotaRawResponse, QuotaSource } from '../../../services/account-quota';
import { EditAccount } from '../edit-account';

const ACCOUNT_ID = 'mock-id';
const ACCOUNT_NAME = 'test-user@example.com';

const mockGetAccountResponse = {
  account: [
    {
      id: ACCOUNT_ID,
      name: ACCOUNT_NAME,
      a: [
        { n: 'sn', _content: 'User' },
        { n: 'givenName', _content: 'Test' },
        { n: 'displayName', _content: 'Test User' },
        { n: 'zimbraCOSId', _content: 'cos-1' },
        { n: 'zimbraAccountStatus', _content: 'active' },
        { n: 'zimbraPrefLocale', _content: 'en' },
        { n: 'zimbraMailHost', _content: 'mail.example.com' },
        { n: 'zimbraPasswordMinLength', _content: '6' },
      ],
    },
  ],
};

const mockAccountQuotaResponse: GetAccountQuotaRawResponse = {
  total: {
    used: 5368709120,
    computedLimit: { type: 'limited', value: 10737418240, source: 'account' },
    status: 'UNDERQUOTA',
  },
  modules: {
    mailbox: { used: 4000000000 },
    files: { used: 1000000000 },
    wsc: { used: 368709120 },
  },
};

function setupAdvancedEditAccountMocks(): void {
  createBrowserSoapAPIInterceptor('GetAccount', mockGetAccountResponse);
  createBrowserSoapAPIInterceptor('SearchDirectory', {
    cos: [{ name: 'default', id: 'cos-1' }],
  });
  createBrowserAPIInterceptor('post', '/service/extension/zextras_admin/core/attributes/get', () =>
    HttpResponse.json({
      attributes: {
        abqMode: [{ value: 'enabled' }],
        backupEnabled: [{ value: 'TRUE' }],
        backupSelfUndeleteAllowed: [{ value: '' }],
      },
    }),
  );
  createBrowserAPIInterceptor('get', `/services/storages/admin/quota/accounts/${ACCOUNT_ID}`, () =>
    HttpResponse.json(mockAccountQuotaResponse, { status: 200 }),
  );
  createBrowserAPIInterceptor(
    'get',
    '/services/storages/admin/quota/config/domains/domain-id',
    () => HttpResponse.json(null, { status: 404 }),
  );
}

const expectNoNotification = () =>
  expect(page.getByRole('region', { name: 'Notifications' }).element().textContent).toBe('');

describe('EditAccount (browser)', () => {
  it('shows Storage usage on initial load in the General tab when quota data is available', async () => {
    setupAdvancedEditAccountMocks();

    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });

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

    await expect.element(page.getByText('Storage usage')).toBeVisible();
  });

  it('does not show Save/Cancel on initial load before any edits', async () => {
    setupAdvancedEditAccountMocks();

    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });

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

    await expect.element(page.getByText('Storage usage')).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Cancel' })).not.toBeInTheDocument();
  });

  it('hides the save button after saving the backup self-undelete switch', async () => {
    createBrowserSoapAPIInterceptor('GetAccount', mockGetAccountResponse);

    let selfUndeleteValue = '';
    createBrowserAPIInterceptor(
      'post',
      '/service/extension/zextras_admin/core/attributes/get',
      () =>
        HttpResponse.json({
          attributes: {
            abqMode: [{ value: '' }],
            backupEnabled: [{ value: '' }],
            backupSelfUndeleteAllowed: [{ value: selfUndeleteValue }],
          },
        }),
    );
    const setCoreAttributesInterceptor = await createBrowserAPIInterceptor(
      'post',
      '/service/extension/zextras_admin/core/attribute/set',
      () => {
        selfUndeleteValue = 'TRUE';
        return HttpResponse.json({});
      },
    );

    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });

    await setupBrowserTest(
      <EditAccount
        account={{ id: ACCOUNT_ID, name: ACCOUNT_NAME }}
        onClose={(): void => {}}
        onSaved={(): void => {}}
        onDeleted={(): void => {}}
        defaultTab={SECURITY}
      />,
      { queryClient, withDomainIdRoute: true, initialRouterEntry: '/domain-id' },
    );

    const restoreSwitch = page.getByRole('switch', { name: 'Allow user to restore messages' });
    await expect.element(restoreSwitch).toBeVisible();
    await expect.element(restoreSwitch).not.toBeChecked();

    await restoreSwitch.click();
    await expect.element(restoreSwitch).toBeChecked();
    await expect.element(page.getByRole('button', { name: 'Save' })).toBeVisible();

    await page.getByRole('button', { name: 'Save' }).click();

    await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument();
    await expect.element(restoreSwitch).toBeChecked();

    expect(setCoreAttributesInterceptor.getCalledTimes()).toBe(1);
    const payload = (await setCoreAttributesInterceptor.getLastRequest().json()) as {
      backupSelfUndeleteAllowed?: { value: boolean; objectName: string; configType: string };
    };
    expect(payload.backupSelfUndeleteAllowed).toEqual({
      value: true,
      objectName: ACCOUNT_ID,
      configType: 'account',
    });
  });

  it('shows the saved total quota value on load', async () => {
    setupAdvancedEditAccountMocks();

    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });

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

    const quotaInput = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(quotaInput).toBeVisible();
    await expect.element(quotaInput).toHaveValue(10);
  });

  it('hides the save button after saving the total quota', { timeout: 20_000 }, async () => {
    setupAdvancedEditAccountMocks();

    const putQuotaInterceptor = await createBrowserAPIInterceptor(
      'put',
      `/services/storages/admin/quota/config/accounts/${ACCOUNT_ID}`,
      () => HttpResponse.json({}),
    );

    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });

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

    const quotaInput = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
    await expect.element(quotaInput).toHaveValue(10);
    await expect.element(page.getByRole('textbox', { name: /^Surname/ })).toHaveValue('User');

    await userEvent.clear(quotaInput);
    await userEvent.type(quotaInput, '5');
    await expect.element(quotaInput).toHaveValue(5);

    const saveButton = page.getByRole('button', { name: 'Save' });
    await expect.element(saveButton).toBeVisible();

    await userEvent.click(saveButton);

    await expect.poll(() => putQuotaInterceptor.getCalledTimes(), { timeout: 10_000 }).toBe(1);

    await expect.element(page.getByText('Changes have been saved successfully')).toBeVisible();

    await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it('shows an error toast and keeps the form dirty when ModifyAccount returns a seats Fault', async () => {
    createBrowserSoapAPIInterceptor('GetAccount', mockGetAccountResponse);
    createBrowserSoapAPIInterceptor('SearchDirectory', {
      cos: [{ name: 'default', id: 'cos-1' }],
    });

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

    const modifyAccountInterceptor = await createBrowserAPIInterceptor(
      'post',
      '/service/admin/soap/ModifyAccountRequest',
      () =>
        HttpResponse.json({
          Body: {
            Fault: {
              Code: { Value: 'soap:Receiver' },
              Reason: {
                Text: 'permission denied: Cannot modify account: not enough seats available for the new edition.',
              },
              Detail: {
                Error: {
                  Code: 'service.FAILURE',
                  Trace: 'test-trace',
                },
              },
            },
          },
        }),
    );

    const displayNameInput = page.getByRole('textbox', { name: 'Display Name' });
    await expect.element(displayNameInput).toBeVisible();
    await expect.element(displayNameInput).toHaveValue('Test User');
    await userEvent.clear(displayNameInput);
    await userEvent.type(displayNameInput, 'Updated Name');
    await expect.element(displayNameInput).toHaveValue('Updated Name');

    const saveButton = page.getByRole('button', { name: 'Save' });
    await expect.element(saveButton).toBeVisible();
    await saveButton.click();

    await expect
      .element(
        page
          .getByRole('region', { name: 'Notifications' })
          .getByText(/not enough seats available for the new edition/i),
      )
      .toBeVisible();
    await expect
      .element(page.getByText('Changes have been saved successfully'))
      .not.toBeInTheDocument();
    await expect.element(saveButton).toBeVisible();
    expect(modifyAccountInterceptor.getCalledTimes()).toBe(1);
  });

  describe('validation', () => {
    const TEN_GB = 10_737_418_240;
    const surname = () => page.getByRole('textbox', { name: /^Surname/ });
    const password = () => page.getByLabelText(/^Password/);
    const repeatPassword = () => page.getByLabelText(/^Repeat Password/);
    const saveButton = () => page.getByRole('button', { name: 'Save', exact: true });
    const notification = (text: string) =>
      page.getByRole('region', { name: 'Notifications' }).getByText(text);

    async function setupGeneralTab({
      hasDomainQuota = true,
      quotaSource = 'account',
    }: { hasDomainQuota?: boolean; quotaSource?: QuotaSource } = {}) {
      setupAdvancedEditAccountMocks();
      createBrowserAPIInterceptor(
        'get',
        `/services/storages/admin/quota/accounts/${ACCOUNT_ID}`,
        () =>
          HttpResponse.json({
            ...mockAccountQuotaResponse,
            total: {
              ...mockAccountQuotaResponse.total,
              computedLimit: { type: 'limited', value: TEN_GB, source: quotaSource },
            },
          }),
      );
      if (hasDomainQuota) {
        createBrowserAPIInterceptor(
          'get',
          '/services/storages/admin/quota/config/domains/domain-id',
          () => HttpResponse.json({ limit: TEN_GB }),
        );
      }
      const queryClient = getQueryClient();
      queryClient.setQueryData(['advanced-supported'], { supported: true });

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
      await expect.element(surname()).toHaveValue('User');
    }

    it('marks an emptied surname until it is filled again', async () => {
      await setupGeneralTab();

      await userEvent.clear(surname());
      await expect.element(surname()).toHaveAccessibleDescription('Surname is required');
      await expect.element(surname()).toHaveAttribute('aria-invalid', 'true');

      await userEvent.fill(surname(), 'Doe');
      await expect.element(surname()).not.toHaveAttribute('aria-invalid');
      await expect.element(surname()).not.toHaveAccessibleDescription();
    });

    it('marks a password that is too short', async () => {
      await setupGeneralTab();

      await userEvent.fill(password(), 'abc');

      await expect
        .element(password())
        .toHaveAccessibleDescription('The password must have at least 6 characters');
    });

    it('marks the repeated password as different only once it is edited', async () => {
      await setupGeneralTab();

      await userEvent.fill(password(), 'secret123');
      await expect.element(saveButton()).toBeVisible();
      await expect.element(repeatPassword()).not.toHaveAttribute('aria-invalid');

      await userEvent.fill(repeatPassword(), 'secret124');
      await expect.element(repeatPassword()).toHaveAccessibleDescription('Passwords do not match');

      await userEvent.fill(repeatPassword(), 'secret123');
      await expect.element(repeatPassword()).not.toHaveAttribute('aria-invalid');
    });

    it('marks a password that was not repeated when saving', async () => {
      await setupGeneralTab();

      await userEvent.fill(password(), 'secret123');
      await saveButton().click();

      await expect.element(repeatPassword()).toHaveAccessibleDescription('Passwords do not match');
      await expect.element(repeatPassword()).toHaveFocus();
      expectNoNotification();
    });

    describe('focus after a refused save', () => {
      const quota = () => page.getByRole('spinbutton', { name: 'Total quota(GB)' });
      const phone = () => page.getByRole('textbox', { name: 'Phone', exact: true });
      const recoveryEmail = () => page.getByRole('textbox', { name: 'User Recovery Email' });

      it.each([
        { name: 'surname', tab: 'GENERAL', edited: surname, value: '', invalid: surname },
        { name: 'password', tab: 'GENERAL', edited: password, value: 'abc', invalid: password },
        {
          name: 'repeated password',
          tab: 'GENERAL',
          edited: password,
          value: 'secret123',
          invalid: repeatPassword,
        },
        { name: 'total quota', tab: 'GENERAL', edited: quota, value: '20', invalid: quota },
        { name: 'phone', tab: 'PROFILE', edited: phone, value: 'abc', invalid: phone },
        {
          name: 'recovery email',
          tab: 'SECURITY',
          edited: recoveryEmail,
          value: 'recovery@',
          invalid: recoveryEmail,
        },
      ])('goes to the invalid $name', async ({ tab, edited, value, invalid }) => {
        await setupGeneralTab();
        await expect.element(quota()).toHaveValue(10);
        await expect
          .element(quota())
          .toHaveAccessibleDescription(/The maximum allowed value is 10 GB/);
        await page.getByRole('tab', { name: tab, exact: true }).click();

        await userEvent.fill(edited(), value);
        await saveButton().click();

        await expect.element(invalid()).toHaveAttribute('aria-invalid', 'true');
        await expect.element(invalid()).toHaveFocus();
      });

      it.each([
        { name: 'surname', tab: 'GENERAL', openTab: 'PROFILE', field: surname, value: '' },
        { name: 'password', tab: 'GENERAL', openTab: 'SECURITY', field: password, value: 'abc' },
        { name: 'total quota', tab: 'GENERAL', openTab: 'PROFILE', field: quota, value: '20' },
        { name: 'phone', tab: 'PROFILE', openTab: 'GENERAL', field: phone, value: 'abc' },
        {
          name: 'recovery email',
          tab: 'SECURITY',
          openTab: 'GENERAL',
          field: recoveryEmail,
          value: 'recovery@',
        },
      ])(
        'opens the $tab tab for the invalid $name when $openTab is open',
        async ({ tab, openTab, field, value }) => {
          const tabItem = (name: string) => page.getByRole('tab', { name, exact: true });
          await setupGeneralTab();
          await expect.element(quota()).toHaveValue(10);
          await expect
            .element(quota())
            .toHaveAccessibleDescription(/The maximum allowed value is 10 GB/);
          await tabItem(tab).click();
          await userEvent.fill(field(), value);
          await tabItem(openTab).click();
          await expect.element(field()).not.toBeInTheDocument();

          await saveButton().click();

          await expect.element(tabItem(tab)).toHaveAttribute('aria-selected', 'true');
          await expect.element(field()).toHaveAttribute('aria-invalid', 'true');
          await expect.element(field()).toHaveFocus();
        },
      );

      it('focuses the field when the next frame comes before the tab is rendered', async () => {
        await setupGeneralTab();
        await page.getByRole('tab', { name: 'PROFILE', exact: true }).click();
        await userEvent.fill(phone(), 'abc');
        await page.getByRole('tab', { name: 'GENERAL', exact: true }).click();
        await expect.element(phone()).not.toBeInTheDocument();
        const nextFrame = vi
          .spyOn(globalThis, 'requestAnimationFrame')
          .mockImplementation((callback) => {
            callback(performance.now());
            return 0;
          });
        onTestFinished(() => nextFrame.mockRestore());

        await saveButton().click();

        await expect.element(phone()).toBeVisible();
        await expect.element(phone()).toHaveFocus();
      });

      describe('with several invalid fields', () => {
        const invalidSurname = { tab: 'GENERAL', field: surname, value: '' };
        const invalidQuota = { tab: 'GENERAL', field: quota, value: '20' };
        const shortPassword = { tab: 'GENERAL', field: password, value: 'abc' };
        const passwordNotRepeated = { tab: 'GENERAL', field: password, value: 'secret123' };
        const invalidPhone = { tab: 'PROFILE', field: phone, value: 'abc' };
        const invalidRecoveryEmail = { tab: 'SECURITY', field: recoveryEmail, value: 'recovery@' };

        it.each([
          {
            name: 'the phone before the recovery email',
            edits: [invalidPhone, invalidRecoveryEmail],
            tab: 'PROFILE',
            invalid: phone,
            message: 'allowed chars are whitespaces, numbers and symbols -+()/,.',
          },
          {
            name: 'the repeated password before the phone',
            edits: [passwordNotRepeated, invalidPhone],
            tab: 'GENERAL',
            invalid: repeatPassword,
            message: 'Passwords do not match',
          },
          {
            name: 'the total quota before the password',
            edits: [shortPassword, invalidQuota],
            tab: 'GENERAL',
            invalid: quota,
            message: 'This value exceeds the domain limit (10 GB). Please enter a lower value.',
          },
          {
            name: 'the surname before the recovery email of the open tab',
            edits: [invalidSurname, invalidRecoveryEmail],
            tab: 'GENERAL',
            invalid: surname,
            message: 'Surname is required',
          },
        ])('goes to $name', async ({ edits, tab, invalid, message }) => {
          const tabItem = (name: string) => page.getByRole('tab', { name, exact: true });
          await setupGeneralTab();
          await expect.element(quota()).toHaveValue(10);
          await expect
            .element(quota())
            .toHaveAccessibleDescription(/The maximum allowed value is 10 GB/);
          for (const edit of edits) {
            await tabItem(edit.tab).click();
            await userEvent.fill(edit.field(), edit.value);
          }

          await saveButton().click();

          await expect.element(tabItem(tab)).toHaveAttribute('aria-selected', 'true');
          await expect.element(invalid()).toHaveAttribute('aria-invalid', 'true');
          await expect.element(invalid()).toHaveAccessibleDescription(message);
          await expect.element(invalid()).toHaveFocus();
          expectNoNotification();
        });
      });
    });

    it('restores the saved quota on Cancel', async () => {
      await setupGeneralTab();
      const quota = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
      await expect.element(quota).toHaveValue(10);

      await userEvent.fill(quota, '5');
      await expect.element(saveButton()).toBeVisible();
      await page.getByRole('button', { name: 'Cancel', exact: true }).click();

      await expect.element(quota).toHaveValue(10);
      await expect.element(saveButton()).not.toBeInTheDocument();
    });

    it('is not dirty after switching unlimited on and off', async () => {
      await setupGeneralTab({ hasDomainQuota: false });
      const unlimited = page.getByRole('switch', { name: 'Unlimited quota' });
      await expect
        .element(page.getByRole('spinbutton', { name: 'Total quota(GB)' }))
        .toHaveValue(10);

      await unlimited.click();
      await expect.element(saveButton()).toBeVisible();
      await unlimited.click();

      await expect.element(saveButton()).not.toBeInTheDocument();
    });

    it('shows the inherited quota again after it is cleared and saved', async () => {
      await setupGeneralTab({ quotaSource: 'domain' });
      const deleteQuotaInterceptor = await createBrowserAPIInterceptor(
        'delete',
        `/services/storages/admin/quota/config/accounts/${ACCOUNT_ID}`,
        () => HttpResponse.json({}),
      );
      const quota = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
      await expect.element(quota).toHaveValue(10);

      await userEvent.clear(quota);
      await expect.element(quota).toHaveValue(null);
      await saveButton().click();

      await expect.element(notification('Changes have been saved successfully')).toBeVisible();
      await expect.element(quota).toHaveValue(10);
      await expect.element(saveButton()).not.toBeInTheDocument();
      expect(deleteQuotaInterceptor.getCalledTimes()).toBe(1);
    });

    it('keeps the saved quota when it cannot be read again', async () => {
      await setupGeneralTab();
      const putQuotaInterceptor = await createBrowserAPIInterceptor(
        'put',
        `/services/storages/admin/quota/config/accounts/${ACCOUNT_ID}`,
        () => HttpResponse.json({}),
      );
      const quota = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
      await expect.element(quota).toHaveValue(10);
      createBrowserAPIInterceptor(
        'get',
        `/services/storages/admin/quota/accounts/${ACCOUNT_ID}`,
        () => HttpResponse.json({}, { status: 500 }),
      );

      await userEvent.fill(quota, '5');
      await saveButton().click();

      await expect.element(notification('Changes have been saved successfully')).toBeVisible();
      await expect.element(saveButton()).not.toBeInTheDocument();
      await expect.element(quota).toHaveValue(5);
      expect(putQuotaInterceptor.getCalledTimes()).toBe(1);
    });

    it('says why a quota over the domain limit is not saved', async () => {
      const putQuotaInterceptor = await createBrowserAPIInterceptor(
        'put',
        `/services/storages/admin/quota/config/accounts/${ACCOUNT_ID}`,
        () => HttpResponse.json({}),
      );
      await setupGeneralTab();
      const quota = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
      await expect.element(quota).toHaveAccessibleDescription(/The maximum allowed value is 10 GB/);

      await userEvent.fill(quota, '20');
      await saveButton().click();

      await expect.element(quota).toHaveAttribute('aria-invalid', 'true');
      await expect
        .element(quota)
        .toHaveAccessibleDescription(
          'This value exceeds the domain limit (10 GB). Please enter a lower value.',
        );
      await expect.element(quota).toHaveFocus();
      expectNoNotification();
      expect(putQuotaInterceptor.getCalledTimes()).toBe(0);
    });

    it('does not save a quota over the domain limit from the unsaved changes dialog', async () => {
      const putQuotaInterceptor = await createBrowserAPIInterceptor(
        'put',
        `/services/storages/admin/quota/config/accounts/${ACCOUNT_ID}`,
        () => HttpResponse.json({}),
      );
      await setupGeneralTab();
      const quota = page.getByRole('spinbutton', { name: 'Total quota(GB)' });
      await expect.element(quota).toHaveAccessibleDescription(/The maximum allowed value is 10 GB/);

      await userEvent.fill(quota, '20');
      await expect.element(saveButton()).toBeEnabled();
      await page.getByRole('button', { name: 'BACK', exact: true }).click();
      await page.getByRole('button', { name: 'Save the changes' }).click();

      await expect.element(quota).toHaveAttribute('aria-invalid', 'true');
      await expect.element(quota).toHaveFocus();
      expectNoNotification();
      expect(putQuotaInterceptor.getCalledTimes()).toBe(0);
    });
  });

  describe('User Recovery Email', () => {
    const recoveryEmail = () => page.getByRole('textbox', { name: 'User Recovery Email' });
    const saveButton = () => page.getByRole('button', { name: 'Save' });

    function getAccountResponseWithRecoveryEmail(address: string) {
      const [account] = mockGetAccountResponse.account;
      return {
        account: [
          {
            ...account,
            a: [...account.a, { n: 'zimbraPrefPasswordRecoveryAddress', _content: address }],
          },
        ],
      };
    }

    async function setupSecurityTab() {
      createBrowserSoapAPIInterceptor(
        'GetAccount',
        getAccountResponseWithRecoveryEmail('recovery@example.com'),
      );
      const modifyAccountInterceptor = await createBrowserAPIInterceptor(
        'post',
        '/service/admin/soap/ModifyAccountRequest',
        () => HttpResponse.json({ Body: { ModifyAccountResponse: { account: [{}] } } }),
      );
      const queryClient = getQueryClient();
      queryClient.setQueryData(['advanced-supported'], { supported: false });

      await setupBrowserTest(
        <EditAccount
          account={{ id: ACCOUNT_ID, name: ACCOUNT_NAME }}
          onClose={(): void => {}}
          onSaved={(): void => {}}
          onDeleted={(): void => {}}
          defaultTab={SECURITY}
        />,
        { queryClient, withDomainIdRoute: true, initialRouterEntry: '/domain-id' },
      );
      await expect.element(recoveryEmail()).toHaveValue('recovery@example.com');
      return modifyAccountInterceptor;
    }

    it('saves an empty value when the address is cleared', async () => {
      const modifyAccountInterceptor = await setupSecurityTab();

      await userEvent.clear(recoveryEmail());
      await expect.element(saveButton()).toBeVisible();
      createBrowserSoapAPIInterceptor('GetAccount', getAccountResponseWithRecoveryEmail(''));
      await saveButton().click();

      await expect.element(page.getByText('Changes have been saved successfully')).toBeVisible();
      await expect.element(saveButton()).not.toBeInTheDocument();
      const payload = (await modifyAccountInterceptor.getLastRequest().json()) as {
        Body: { ModifyAccountRequest: { a: Array<{ n: string; _content: string }> } };
      };
      expect(payload.Body.ModifyAccountRequest.a).toEqual([
        { n: 'zimbraPrefPasswordRecoveryAddress', _content: '' },
      ]);
    });

    it('does not save an invalid address and tells the user why', async () => {
      const modifyAccountInterceptor = await setupSecurityTab();

      await userEvent.fill(recoveryEmail(), 'recovery@');
      await expect.element(saveButton()).toBeVisible();
      await saveButton().click();

      await expect
        .element(recoveryEmail())
        .toHaveAccessibleDescription('Enter valid email Address');
      await expect.element(recoveryEmail()).toHaveFocus();
      expectNoNotification();
      await expect.element(recoveryEmail()).toHaveValue('recovery@');
      await expect.element(saveButton()).toBeVisible();
      expect(modifyAccountInterceptor.getCalledTimes()).toBe(0);
    });
  });
});

const DARK_SURFACE = 'rgb(32, 33, 35)';

function paintedSurface(element: Element | null): string {
  if (!element) return 'none';
  const background = getComputedStyle(element).backgroundColor;
  return background === 'rgba(0, 0, 0, 0)' || background === 'transparent'
    ? paintedSurface(element.parentElement)
    : background;
}

describe('EditAccount in dark mode', () => {
  useDarkScheme();

  it('paints the header, the tab bar and the content panel with the dark surface', async () => {
    setupAdvancedEditAccountMocks();
    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });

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
    await expect.element(page.getByText('Storage usage')).toBeVisible();

    const header = page.getByRole('button', { name: 'BACK', exact: true }).element().parentElement;
    const tabBarSection = page.getByRole('tablist').element().parentElement;
    const content = page.getByText('Storage usage').element();
    expect({
      header: paintedSurface(header),
      tabBar: paintedSurface(tabBarSection),
      content: paintedSurface(content),
    }).toEqual({ header: DARK_SURFACE, tabBar: DARK_SURFACE, content: DARK_SURFACE });
  });
});
