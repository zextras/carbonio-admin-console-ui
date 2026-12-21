import {expect} from '@playwright/test';
import {adminNotifications, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {createAccountWizardModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/CreateAccountWizardModal';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {sideSecondarySettingsMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SideSecondarySettingsMenu';
import {sideMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {test} from '../../fixtures';
import {KnownIssueLateTimeout} from '../knownIssues';

test.describe('Admin. Domains tests. @AdminTests', () => {
  test.afterEach(async ({adminPage, server, accounts}) => {
    const api = accountApi(adminPage, server.domain);
    await api.resetAccountQuota(await api.getAccountId(accounts.user.login));
  });

  test('ATC02-01-01. Set a quota for the account. The user settings should display how much percent of the available space is filled. @AdminTests', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, 'No Users Quote in Mail list in Account Settings');
    const api = accountApi(adminPage, server.domain);
    const userId = await api.getAccountId(accounts.user.login);
    await api.resetAccountQuota(userId);
    await api.resetAccountQuota(userId, api.limitedQuota);
    await userPage.reload();
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.settingsTab);
    const settingsNav = sideSecondarySettingsMenu(userPage);
    await settingsNav.generalSettingsChevronDown.click();
    await settingsNav.mailsChevronDown.click();
    // Known failure: the entry is missing. The end-user app's code is not in this repository, so whether the
    // entry would come with the section or with a later request is unknown.
    await expect(settingsNav.userQuota, "User's quota should be in the Mails settings").toBeVisible({
      timeout: KnownIssueLateTimeout,
    });
    await settingsNav.userQuota.click();
    await expect(settingsNav.userQuotaSection).toHaveText(/User's quota\d+\.\d{2} K?B of 1.00 GB used/);
  });

  test.describe('Create account. Display Name', () => {
    let name: string;
    let surname: string;
    let password: string;
    let accountName: string;
    let customDisplayName: string;

    test.beforeEach(async ({adminPage, server}) => {
      name = 'Autotest';
      surname = 'DisplayName' + Date.now();
      password = 'Autotest-Pass-123!';
      accountName = `${name}.${surname}`.toLowerCase() + '@' + server.domain;
      customDisplayName = `Custom ${surname}`;
      await openAdminTab(adminPage, 'domains');
      const menu = domainsSideMenu(adminPage);
      await menu.selectDomain(server.domain);
      await menu.accountsItem.click();
      await domainsAccountsList(adminPage).createAccountButton.click();
      const wizard = createAccountWizardModal(adminPage);
      await wizard.nameInput.fill(name);
      await wizard.surnameInput.fill(surname);
    });

    test('ATC02-01-02. Display Name is auto-filled from Name and Surname in Create Account wizard @AdminTests @shallow', async ({
      adminPage,
    }) => {
      await expect(
        createAccountWizardModal(adminPage).displayNameInput,
        'Display Name should be auto-filled',
      ).toHaveValue(`${name} ${surname}`);
    });

    test.describe('Account is created', () => {
      test.afterEach(async ({adminPage, server}) => {
        const id = await accountApi(adminPage, server.domain).getAccountIdByGetAccount(accountName);
        await deleteAdminApi(adminPage, server).deleteAccount([id]);
      });

      test('ATC02-01-03. Auto-filled Display Name is saved on account creation @AdminTests', async ({
        adminPage,
        server,
      }) => {
        test.fail(true, 'Auto-filled Display Name is sent empty in CreateAccountRequest, so the account is created without it');
        const wizard = createAccountWizardModal(adminPage);
        await wizard.passwordInput.fill(password);
        await wizard.repeatPasswordInput.fill(password);
        await wizard.createWithTheseDataButton.click();
        await expect(
          adminNotifications(adminPage).withText(notifications.accountCreated),
          'Account created notification should be visible',
        ).toBeVisible();
        expect(
          await accountApi(adminPage, server.domain).getAccountDisplayName(accountName),
          'Auto-filled Display Name should be saved',
        ).toBe(`${name} ${surname}`);
        await wizard.closeButton.click();
        const accountsList = domainsAccountsList(adminPage);
        await accountsList.searchInput.fill(accountName);
        await expect(
          accountsList.accountNameCell(accountName),
          'Auto-filled Display Name should be shown in Accounts List',
        ).toHaveText(`${name} ${surname}`);
      });

      test('ATC02-01-04. Display Name typed by hand is saved on account creation @AdminTests', async ({
        adminPage,
        server,
      }) => {
        const wizard = createAccountWizardModal(adminPage);
        await wizard.displayNameInput.fill(customDisplayName);
        await wizard.passwordInput.fill(password);
        await wizard.repeatPasswordInput.fill(password);
        await wizard.createWithTheseDataButton.click();
        await expect(
          adminNotifications(adminPage).withText(notifications.accountCreated),
          'Account created notification should be visible',
        ).toBeVisible();
        expect(
          await accountApi(adminPage, server.domain).getAccountDisplayName(accountName),
          'Typed Display Name should be saved',
        ).toBe(customDisplayName);
        await wizard.closeButton.click();
        const accountsList = domainsAccountsList(adminPage);
        await accountsList.searchInput.fill(accountName);
        await expect(
          accountsList.accountNameCell(accountName),
          'Typed Display Name should be shown in Accounts List',
        ).toHaveText(customDisplayName);
      });
    });
  });
});
