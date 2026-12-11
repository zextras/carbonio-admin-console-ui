import { test as baseTest, BaseTest } from '../../BaseTest';
import { expect } from '@playwright/test';
import { specialUsers } from '../../specialUsers';
import { PageManager } from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager';
import { notifications } from '../../../ApplicationLogic/Application/appData/appConstants';
import { ensureMailTabReady } from '../../uiHelpers/mailTabHelpers';
import { LoginAsUserUnavailable } from '../knownIssues';

const test = baseTest.extend<{ pageManager: PageManager; secondPageManager: PageManager }>({
  page: async ({ browser, domain, baseURL }, use) => {
    const credentials = { login: specialUsers.delegateUser, password: specialUsers.password };
    BaseTest.userForLogin = credentials;
    BaseTest.baseUrl = baseURL;
    BaseTest.domain = domain;
    
    const storagePath = await BaseTest.ApiLogin(credentials, "userForLoginStorageState");
    const page = await browser.newPage({ storageState: storagePath, strictSelectors: false });
    await use(page);
    await page.close();
  },

  secondPage: async ({ browser }, use) => {
    const credentials = { login: specialUsers.delegatedUser, password: specialUsers.password };
    BaseTest.secondUser = credentials;
    
    const storagePath = await BaseTest.ApiLogin(credentials, "userForLoginStorageState");
    const page = await browser.newPage({ storageState: storagePath, strictSelectors: false });
    await use(page);
    await page.close();
  },

  pageManager: async ({ page }, use) => { await use(new PageManager(page)); },
  secondPageManager: async ({ secondPage }, use) => { await use(new PageManager(secondPage)); }
});

test.describe('Admin. Domains tests. @AdminTests', async () => {
  let mailSubject: string;
  let mailBody: string;
  let testUser: string;
  let dateTimePrefix: string;
  let testDomainName: string;
  const galsyncAccountName = 'galsync';
  const delegatingUser = specialUsers.delegateUser;
  const delegatedUser = specialUsers.delegatedUser;

  test.beforeEach(async ({ adminPageManager }, testInfo) => {
    mailSubject = BaseTest.getUniquePrefix(testInfo) + ' Autotest Mail Subject';
    mailBody = BaseTest.getUniquePrefix(testInfo) + ' Autotest Mail Body';
    dateTimePrefix = BaseTest.getUniquePrefix(testInfo);
    testDomainName = dateTimePrefix + 'test-domain.com';
    testUser = specialUsers.deleteAndRestoreUser;

    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
  });

  test.afterEach(async ({ adminPage }) => {
    await adminPage.close();
  });

  test('ATC02-04-01. Open Domains Tab. All lists should be visible. @smoke @AdminTests', async ({ adminPageManager }) => {
    BaseTest.setSuite.smoke();
    await expect(adminPageManager.domainsSideMenu.List.Global.Header, 'Global list header should be visible').toBeVisible();
    await expect(adminPageManager.domainsSideMenu.List.Details.Header, 'Details list header should be visible').toBeVisible();
    await expect(adminPageManager.domainsSideMenu.List.Manage.Header, 'Manage list header should be visible').toBeVisible();
  });

  test('ATC02-04-02. Click on Show Domains Button. Domains list dropdown should be visible @AdminTests', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.Buttons.ShowDomains.click();
    await expect(adminPageManager.domainsSideMenu.Elements.DomainInDropdown.first(), 'Domains list dropdown should be visible').toBeVisible();
  });

  test('ATC02-04-03. Select first domain from dropdown. Domain general settings should be visible @smoke @AdminTests', async ({ adminPageManager }) => {
    BaseTest.setSuite.smoke();
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await expect(adminPageManager.domainsGlobalGeneralSettings.Elements.Title, 'Domains general settings should be visible').toBeVisible();
  });

  test('ATC02-04-04. Click on Domains tab. Domain list should be visible @smoke @AdminTests', async ({ adminPageManager }) => {
    BaseTest.setSuite.smoke();
    await adminPageManager.domainsSideMenu.List.Global.Domains.click();
    await expect(adminPageManager.domainsList.Containers.DomainsListTable, 'Domains list should be visible').toBeVisible();
  });

  test('ATC02-04-05. Delete and restore user account in domain', async ({ adminPageManager }) => {
    test.fail(true, "No Restore option in sidemenu");
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    // A run where the restore fails leaves the account deleted: then fail in 5 s, before deleting anything.
    await adminPageManager.domainsAccountsList.Elements.SearchInput.fill(testUser);
    await expect(adminPageManager.domainsAccountsList.Elements.AccountRow(testUser), `Account ${testUser} should exist`).toBeVisible({timeout: 5_000});
    await adminPageManager.domainsAccountsList.ChooseAccountName(testUser);
    await adminPageManager.domainsUserNameModal.Buttons.Delete.click();
    await adminPageManager.domainsDeleteAccountModal.Buttons.Delete.click();
    await adminPageManager.baseAdminPage.WaitForNotificationHiding();
    await adminPageManager.domainsSideMenu.List.Manage.RestoreAccount.click();
    await adminPageManager.domainsRestoreAccountList.SelectDeletedAccount(testUser);
    await adminPageManager.domainsRestoreAccountList.Buttons.Next.click();
    await adminPageManager.domainsRestoreAccountList.SelectEmailAddressAndDomain(testUser.split('@')[0], BaseTest.domain);
    await adminPageManager.domainsRestoreAccountList.Buttons.Next.click();
    await adminPageManager.domainsRestoreAccountList.Buttons.RestoreAccount.click();
    await adminPageManager.baseAdminPage.WaitForNotificationHiding();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.Elements.SearchInput.click();
    await adminPageManager.domainsAccountsList.Elements.SearchInput.fill(testUser);
    await expect(adminPageManager.domainsAccountsList.Elements.AccountRow(testUser)).toBeVisible();
  });

  test('ATC02-04-06. Create LDAP domain and open account on this domain', async ({adminPageManager}) => {
    test.fixme(true, LoginAsUserUnavailable);
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.Buttons.CreateButton.click();
    await adminPageManager.domainsSideMenu.Buttons.CreateNewDomainButton.click();
    await adminPageManager.domainsCreateTab.Textboxes.DomainName.fill(testDomainName);
     await adminPageManager.domainsCreateTab.Buttons.Next.click();
    await adminPageManager.domainsCreateTab.Textboxes.GALFolderName.waitFor();
    await adminPageManager.domainsCreateTab.Buttons.Next.click();
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsCreateTab.Buttons.Create, notifications.itemCreated(testDomainName));
    await expect(adminPageManager.domainsSideMenu.Textboxes.TypeTheExactDomainName).toHaveValue(testDomainName);
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountNamePartial(galsyncAccountName);
    const [mailPage] = await Promise.all([
      adminPageManager.page.context().waitForEvent('page'),
      adminPageManager.domainsUserNameModal.Buttons.LoginAsUser.click(),
    ]);
    await mailPage.waitForLoadState('domcontentloaded');
    const mailPageManager = new PageManager(mailPage);
    await expect(mailPageManager.sideSecondaryMailMenu.MailFolders.Inbox, 'Mail page should be opened').toBeVisible({timeout: 60000});
    await mailPage.close();
  });


  // The delegation tests use the fixed users test198 and test199.
  test.describe('Mailbox Delegation tests', {lock: 'delegate-users'}, () => {
    test.beforeEach(async ({ apiManager, secondApiManager, adminApiManager }) => {
        await apiManager.mailsAPI.DeleteMailsViaAPI(delegatingUser);
        await secondApiManager.mailsAPI.DeleteMailsViaAPI(delegatedUser);
    });

    test.afterEach(async ({ adminApiManager, apiManager, secondApiManager }) => {
        await apiManager.mailsAPI.DeleteMailsViaAPI(delegatingUser);
        await secondApiManager.mailsAPI.DeleteMailsViaAPI(delegatedUser);
        await adminApiManager.delegatesAPI.clearDelegateRights(delegatingUser, delegatedUser, await adminApiManager.accountAPI.getAccountId(delegatedUser));
    });

    // The sent mail is looked for in Sent, so Save to sent must be on in the default COS.
    test('ATC02-04-07. Delegate mailbox access and verify mail sending', {lock: 'default-cos-save-to-sent'}, async ({ adminPageManager, adminApiManager, pageManager, secondPageManager }) => {
      BaseTest.doubleTimeout();
      await adminApiManager.cosApi.enableCosToggle('default', adminApiManager.cosApi.CosToggles.SaveToSent);
      await adminApiManager.delegatesAPI.setDelegateReadAndSendAs(delegatingUser, delegatedUser);
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
      await adminPageManager.domainsAccountsList.ChooseAccountNamePartial(delegatingUser);
      await adminPageManager.domainsUserNameModal.Tabs.Delegates.click();
      await expect(adminPageManager.userNameDelegatesTab.Elements.ReadWriteSection(delegatedUser)).toBeVisible();
      await expect(adminPageManager.userNameDelegatesTab.Elements.SendSection(delegatedUser)).toBeVisible();
    
      await pageManager.page.goto('/');
      await ensureMailTabReady(pageManager);
      await pageManager.headerMenu.Buttons.NewItem.click();
      await pageManager.newMail.fill(delegatingUser, mailSubject, mailBody);
      await pageManager.newMail.Buttons.Send.click();
      await pageManager.baseApplicationPage.WaitForNotificationWithTextHiding(notifications.sendingMessage);
      await pageManager.baseApplicationPage.WaitForNotificationWithTextHiding(notifications.messageSent);
      await pageManager.sideSecondaryMailMenu.MailFolders.Sent.click();
      await pageManager.baseApplicationPage.DoAnActionIfElementIsHidden(
        pageManager.mailsList.Elements.Letter.locator(`"${mailSubject}"`),
        async () => { await pageManager.sideSecondaryMailMenu.OpenMailFolder.Sent(); },
      );
      await expect(pageManager.mailsList.Elements.Letter.locator(`"${mailSubject}"`), 'Sent mail should be visible').toBeVisible();

      await secondPageManager.page.goto('/');
      await ensureMailTabReady(secondPageManager);
      await expect(secondPageManager.sideSecondaryMailMenu.Elements.UserNameDelegatedSection(delegatingUser)).toBeVisible();
      await secondPageManager.sideSecondaryMailMenu.Buttons.ExpandFolder.nth(1).click();
      await secondPageManager.sideSecondaryMailMenu.MailFolders.Inbox.nth(1).click();
      const delegatedMail = secondPageManager.mailsList.Elements.Letter.locator(`"${mailSubject}"`);
      await secondPageManager.baseApplicationPage.DoAnActionIfElementIsHidden(
        delegatedMail,
        async () => {
          await secondPageManager.sideSecondaryMailMenu.MailFolders.Inbox.nth(1).click();
        },
      );
      await delegatedMail.click();
      await expect(secondPageManager.mailDetails.Containers.MainContainer, 'Delegated mail should be opened').toBeVisible();
    });
  });

  // The quota tests change the quota of the test domain itself.
  test.describe('Domain Storage Quota tests', {lock: 'domain-quota'}, () => {
    test.beforeEach(async ({ adminApiManager }) => {
      await adminApiManager.deleteAdminAPI.DeleteDomainQuota(BaseTest.domain);
    });

    test.afterEach(async ({ adminApiManager }) => {
      await adminApiManager.deleteAdminAPI.DeleteDomainQuota(BaseTest.domain);
    });

    test('ATC02-04-08. Verify storage quota formatting with 1 GB limit', async ({ adminPageManager, pageManager }) => {
      test.fail(true, "No notification on saving a new quota value: the admin console shows a snackbar only when SetDomainQuota fails (apps/admin-ui-domains/src/services/use-set-domain-quota.ts).");
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Details.GeneralSettings.click();
      await adminPageManager.domainsGlobalGeneralSettings.Input.MaxQuotaPerAccount.fill('1');
      await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsGlobalGeneralSettings.Buttons.Save, notifications.changeSaved);
      await pageManager.page.goto('/');
      await ensureMailTabReady(pageManager);
      await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.Settings);
      await pageManager.sideSecondarySettingsMenu.Tabs.Storage.click();//fails here
      await pageManager.baseApplicationPage.DoReloadIfElementIsHidden(pageManager.settingsStorage.Elements.Usage('1 GB'));
      await expect(pageManager.settingsStorage.Elements.Usage('1 GB')).toBeVisible();
    });
  });

  test('ATC02-04-09. Verify "Global Address List" header title should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Details.GlobalAddressList.click();
    await expect(adminPageManager.domainsGlobalAddressList.Elements.Title, '"Global Address List" header title should be visible').toBeVisible();
  });

  test('ATC02-04-10. Verify GAL action buttons should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Details.GlobalAddressList.click();
    await expect(adminPageManager.domainsGlobalAddressList.Buttons.Create, 'Create button should be visible').toBeVisible();
    await expect(adminPageManager.domainsGlobalAddressList.Buttons.ReSync, 'Re-Sync button should be visible').toBeVisible();
    await expect(adminPageManager.domainsGlobalAddressList.Buttons.Delete, 'Delete button should be visible').toBeVisible();
  });

  test('ATC02-04-11. Verify GAL Sync Accounts table should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Details.GlobalAddressList.click();
    await expect(adminPageManager.domainsGlobalAddressList.Tables.GalSyncAccountsTable, 'GAL Sync Accounts table should be visible').toBeVisible();
  });

  test('ATC02-04-12. Verify all inputs are populated with default values', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Details.GlobalAddressList.click();
    await adminPageManager.domainsGlobalAddressList.checkDefaultInputValues();
  });

  test('ATC02-04-13. Verify "CHANGE TO" dropdown list should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Details.GlobalAddressList.click();
    await adminPageManager.domainsGlobalAddressList.Dropdowns.ChangeTo.click();
    await expect(adminPageManager.domainsGlobalAddressList.Containers.ChangeToMenu, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC02-04-14. Verify "Interval" dropdown list should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Details.GlobalAddressList.click();
    await adminPageManager.domainsGlobalAddressList.Dropdowns.Interval.click();
    await expect(adminPageManager.domainsGlobalAddressList.Containers.DropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });
});