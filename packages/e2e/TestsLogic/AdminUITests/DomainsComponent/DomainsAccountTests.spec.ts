import {expect} from '@playwright/test';
import {adminNotifications, escapeRegExp, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {domainsAdministratorsModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAdministratorsModal';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsUserNameModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsUserNameModal';
import {userNameGeneralTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameGeneralTab';
import {createAccountWizardModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/CreateAccountWizardModal';
import {unsavedChangesModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/UnsavedChangesModal';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {sideSecondarySettingsMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SideSecondarySettingsMenu';
import {sideMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {test as base} from '../../fixtures';
import {uniquePrefix} from '../../uniquePrefix';
import {KnownIssueLateTimeout} from '../knownIssues';

type AccountToMove = {id: string; name: string; localPart: string; targetDomain: string};

const SEEDED_DISPLAY_NAME = 'Seeded Account';

const test = base.extend<{seededAccount: {id: string; name: string}; accountToMove: AccountToMove}>({
  // An account of its own, so the editor test reads nothing other tests change; deleted afterwards.
  seededAccount: async ({adminPage, server}, use, testInfo) => {
    const created = await accountApi(adminPage, server.domain).createAccount(
      `edit${uniquePrefix(testInfo)}@${server.domain}`,
      'Autotest-Pass-123!',
      SEEDED_DISPLAY_NAME,
    );
    await use(created);
    await deleteAdminApi(adminPage, server).deleteAccount([created.id]);
  },
  // An account and an empty domain to move it to; both deleted afterwards, wherever the account is.
  accountToMove: async ({adminPage, server}, use, testInfo) => {
    const prefix = uniquePrefix(testInfo);
    const localPart = `move${prefix}`;
    const targetDomain = `${prefix}test-domain.com`;
    await baseAdminApi(adminPage, server.domain).createDomain(targetDomain);
    const created = await accountApi(adminPage, server.domain).createAccount(
      `${localPart}@${server.domain}`,
      'Autotest-Pass-123!',
    );
    await use({...created, localPart, targetDomain});
    const cleanup = deleteAdminApi(adminPage, server);
    await cleanup.deleteAccount([created.id]);
    await cleanup.deleteTestDomain(targetDomain);
  },
});

test.describe('Admin. Domains tests.', () => {
  test.afterEach(async ({adminPage, server, accounts}) => {
    const api = accountApi(adminPage, server.domain);
    await api.resetAccountQuota(await api.getAccountId(accounts.user.login));
  });

  test('ATC02-01-01. Set a quota for the account. The user settings should display how much percent of the available space is filled.', async ({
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

    test('ATC02-01-02. Display Name is auto-filled from Name and Surname in Create Account wizard @shallow', async ({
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

      test('ATC02-01-03. Auto-filled Display Name is saved on account creation', async ({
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

      test('ATC02-01-04. Display Name typed by hand is saved on account creation', async ({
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

test.describe('Admin. Domains tests. Account editor', () => {
  test('ATC02-01-05. Open an account from the list, reload, then close it. The editor should open in the content panel at its own address and close back to the list', async ({
    adminPage,
    server,
    seededAccount,
  }) => {
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.accountsItem.click();
    const list = domainsAccountsList(adminPage);
    const editor = domainsAdministratorsModal(adminPage, seededAccount.name);

    await list.chooseAccountName(seededAccount.name);

    await expect(editor.mainContainer, 'The editor should open in the content panel').toBeVisible();
    await expect(adminPage, 'The address should name the edited account').toHaveURL(
      new RegExp(`/accounts/edit/${escapeRegExp(seededAccount.id)}$`),
    );
    await expect(list.searchInput, 'The list should give way to the editor').toBeHidden();

    await adminPage.reload();
    await expect(editor.mainContainer, 'The editor should reopen from its address').toBeVisible();

    await editor.backButton.click();
    await expect(list.searchInput, 'Closing should show the list again').toBeVisible();
    await expect(adminPage, 'Closing should return to the list address').toHaveURL(/\/accounts$/);
    await expect(editor.mainContainer, 'The editor should be closed').toBeHidden();
  });

  test('ATC02-01-06. Move an account to another domain and change its display name, then save. The editor should close to the list once both are saved', async ({
    adminPage,
    server,
    accountToMove,
  }) => {
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.accountsItem.click();
    const list = domainsAccountsList(adminPage);
    const editor = domainsAdministratorsModal(adminPage, accountToMove.name);
    const general = userNameGeneralTab(adminPage);
    const movedName = `${accountToMove.localPart}@${accountToMove.targetDomain}`;
    const api = accountApi(adminPage, server.domain);

    await list.chooseAccountName(accountToMove.name);
    await general.displayName.fill('Moved Account');
    await general.chooseDomain(accountToMove.targetDomain);
    await domainsUserNameModal(adminPage).saveButton.click();

    await expect(list.searchInput, 'Saving the move should close the editor to the list').toBeVisible();
    await expect(adminPage, 'Closing should return to the list address').toHaveURL(/\/accounts$/);
    await expect(editor.mainContainer, 'The editor should be closed').toBeHidden();
    await expect(
      adminPage.getByRole('heading', {name: 'You have unsaved changes', exact: true}),
      'Closing after the save should not ask about unsaved changes',
    ).toBeHidden();
    await expect.poll(() => api.accountExists(movedName), 'The account should have moved to the other domain').toBe(true);
    await expect.poll(() => api.getAccountDisplayName(movedName), 'The display name should be saved too').toBe('Moved Account');
  });

  test('ATC02-01-07. Change the display name, then press the browser Back. The console should ask first, and leaving should return to the list without saving the change', async ({
    adminPage,
    server,
    seededAccount,
  }) => {
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.accountsItem.click();
    const list = domainsAccountsList(adminPage);
    const editor = domainsAdministratorsModal(adminPage, seededAccount.name);
    const prompt = unsavedChangesModal(adminPage);
    const editorUrl = new RegExp(`/accounts/edit/${escapeRegExp(seededAccount.id)}$`);

    await list.chooseAccountName(seededAccount.name);
    await userNameGeneralTab(adminPage).displayName.fill('Not Saved');
    await adminPage.goBack();

    await expect(prompt.dialog, 'Going back with an unsaved change should ask first').toBeVisible();
    await expect(adminPage, 'The editor should keep its address while asking').toHaveURL(editorUrl);

    await prompt.leaveAnywayButton.click();
    await expect(list.searchInput, 'Leaving should show the list again').toBeVisible();
    await expect(adminPage, 'Leaving should return to the list address').toHaveURL(/\/accounts$/);
    await expect(editor.mainContainer, 'The editor should be closed').toBeHidden();
    await expect
      .poll(() => accountApi(adminPage, server.domain).getAccountDisplayName(seededAccount.name), 'The change should not be saved')
      .toBe(SEEDED_DISPLAY_NAME);
  });
});
