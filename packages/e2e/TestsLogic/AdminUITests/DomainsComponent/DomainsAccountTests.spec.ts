import {expect} from '@playwright/test';
import {BaseTest, test} from '../../BaseTest';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';

test.describe('Admin. Domains tests. @AdminTests', async () => {
  test.beforeEach(async () => {
    BaseTest.setAdminSuite.domains();
  });

  test.afterEach(async ({page, adminApiManager}) => {
    await adminApiManager.accountAPI.ResetAccountQuota(await adminApiManager.accountAPI.getAccountId(BaseTest.userForLogin.login));
    await page.close();
  });

  test('ATC02-01-01. Set a quota for the account. The user settings should display how much percent of the available space is filled. @AdminTests', async ({pageManager, adminApiManager}) => {
    test.fail(true, 'No Users Quote in Mail list in Account Settings');
    const userId = await adminApiManager.accountAPI.getAccountId(BaseTest.userForLogin.login);
    await adminApiManager.accountAPI.ResetAccountQuota(userId);
    await adminApiManager.accountAPI.ResetAccountQuota(userId, adminApiManager.accountAPI.AccountQuota.Limited);
    await pageManager.page.reload();
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.Settings);
    await pageManager.sideSecondarySettingsMenu.Chevrons.GeneralSettingsShevronDown.click();
    await pageManager.sideSecondarySettingsMenu.Chevrons.MailsShevronDown.click();
    // Known failure: the entry is missing, so fail in 5 s instead of waiting 20 s for the click.
    await expect(pageManager.sideSecondarySettingsMenu.ParagraphMails.UserQuota, "User's quota should be in the Mails settings").toBeVisible({timeout: 5_000});
    await pageManager.sideSecondarySettingsMenu.ParagraphMails.UserQuota.click();
    await expect(pageManager.sideSecondarySettingsMenu.Containers.UserQuotaSection).toHaveText(/User's quota\d+\.\d{2} K?B of 1.00 GB used/);
  });

  test.describe('Create account. Display Name', async () => {
    let name: string;
    let surname: string;
    let password: string;
    let accountName: string;
    let customDisplayName: string;

    test.beforeEach(async ({adminPageManager}) => {
      name = 'Autotest';
      surname = 'DisplayName' + Date.now();
      password = 'Autotest-Pass-123!';
      accountName = `${name}.${surname}`.toLowerCase() + '@' + BaseTest.domain;
      customDisplayName = `Custom ${surname}`;
      await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
      await adminPageManager.domainsAccountsList.Buttons.CreateAccount.click();
      await adminPageManager.createAccountWizardModal.Elements.NameInput.fill(name);
      await adminPageManager.createAccountWizardModal.Elements.SurnameInput.fill(surname);
    });

    test('ATC02-01-02. Display Name is auto-filled from Name and Surname in Create Account wizard @AdminTests', async ({adminPageManager}) => {
      await expect(adminPageManager.createAccountWizardModal.Elements.DisplayNameInput, 'Display Name should be auto-filled').toHaveValue(`${name} ${surname}`);
    });

    test.describe('Account is created', async () => {
      test.afterEach(async ({adminApiManager}) => {
        await adminApiManager.deleteAdminAPI.DeleteAccount([await adminApiManager.accountAPI.getAccountIdByGetAccount(accountName)]);
      });

      test('ATC02-01-03. Auto-filled Display Name is saved on account creation @AdminTests', async ({adminPageManager, adminApiManager}) => {
        test.fail(true, 'Auto-filled Display Name is sent empty in CreateAccountRequest, so the account is created without it');
        await adminPageManager.createAccountWizardModal.Elements.PasswordInput.fill(password);
        await adminPageManager.createAccountWizardModal.Elements.RepeatPasswordInput.fill(password);
        await adminPageManager.createAccountWizardModal.Buttons.CreateWithTheseData.click();
        await expect(adminPageManager.baseAdminPage.AdminNotifications.WithText(notifications.accountCreated), 'Account created notification should be visible').toBeVisible();
        expect(await adminApiManager.accountAPI.getAccountDisplayName(accountName), 'Auto-filled Display Name should be saved').toBe(`${name} ${surname}`);
        await adminPageManager.createAccountWizardModal.Buttons.Close.click();
        await adminPageManager.domainsAccountsList.Elements.SearchInput.fill(accountName);
        await expect(adminPageManager.domainsAccountsList.Elements.AccountNameCell(accountName), 'Auto-filled Display Name should be shown in Accounts List').toHaveText(`${name} ${surname}`);
      });

      test('ATC02-01-04. Display Name typed by hand is saved on account creation @AdminTests', async ({adminPageManager, adminApiManager}) => {
        await adminPageManager.createAccountWizardModal.Elements.DisplayNameInput.fill(customDisplayName);
        await adminPageManager.createAccountWizardModal.Elements.PasswordInput.fill(password);
        await adminPageManager.createAccountWizardModal.Elements.RepeatPasswordInput.fill(password);
        await adminPageManager.createAccountWizardModal.Buttons.CreateWithTheseData.click();
        await expect(adminPageManager.baseAdminPage.AdminNotifications.WithText(notifications.accountCreated), 'Account created notification should be visible').toBeVisible();
        expect(await adminApiManager.accountAPI.getAccountDisplayName(accountName), 'Typed Display Name should be saved').toBe(customDisplayName);
        await adminPageManager.createAccountWizardModal.Buttons.Close.click();
        await adminPageManager.domainsAccountsList.Elements.SearchInput.fill(accountName);
        await expect(adminPageManager.domainsAccountsList.Elements.AccountNameCell(accountName), 'Typed Display Name should be shown in Accounts List').toHaveText(customDisplayName);
      });
    });
  });
});

