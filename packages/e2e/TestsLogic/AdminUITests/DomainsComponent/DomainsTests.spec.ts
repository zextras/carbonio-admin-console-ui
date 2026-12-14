import {expect} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {cosApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/CosApi';
import {delegatesApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DelegatesAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {createDomain} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsCreateTab';
import {domainsDeleteAccountModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsDeleteAccountModal';
import {domainsGlobalAddressList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsGlobalAddressList';
import {domainsGlobalGeneralSettings} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsGlobalGeneralSettings';
import {domainsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsList';
import {domainsRestoreAccountList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsRestoreAccountList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsUserNameModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsUserNameModal';
import {userNameDelegatesTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameDelegatesTab';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {mailsApi} from '../../../ApplicationLogic/Application/ApplicationAPILogic/Mails/MailsAPI';
import {headerMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {mailDetails} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/MailDetails';
import {mailsList} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/MailsList';
import {newMail} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/NewMail';
import {sideSecondaryMailMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import {settingsStorage} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SettingsStorage';
import {sideSecondarySettingsMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SideSecondarySettingsMenu';
import {sideMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {
  reloadIfHidden,
  repeatIfHidden,
  waitForNotificationWithTextHidden,
} from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/BaseApplicationPage';
import {test as base} from '../../fixtures';
import {specialUsers} from '../../specialUsers';
import {accountsForWorker} from '../../testAccounts';
import {ensureMailTabReady} from '../../uiHelpers/mailTabHelpers';
import {uniquePrefix} from '../../uniquePrefix';

// The delegation tests use two fixed accounts: test198 delegates its mailbox to test199.
const test = base.extend({
  accounts: async ({domain}, use, workerInfo) => {
    const fixed = (login: string) => ({login, password: specialUsers.password});
    await use({
      ...accountsForWorker(workerInfo.parallelIndex, domain),
      user: fixed(specialUsers.delegateUser),
      second: fixed(specialUsers.delegatedUser),
    });
  },

  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'domains');
    await use(adminPage);
  },
});

test.describe('Admin. Domains tests. @AdminTests', () => {
  let mailSubject: string;
  let mailBody: string;
  let testUser: string;
  let dateTimePrefix: string;
  let testDomainName: string;
  const galsyncAccountName = 'galsync';
  const delegatingUser = specialUsers.delegateUser;
  const delegatedUser = specialUsers.delegatedUser;

  test.beforeEach(({}, testInfo) => {
    mailSubject = uniquePrefix(testInfo) + ' Autotest Mail Subject';
    mailBody = uniquePrefix(testInfo) + ' Autotest Mail Body';
    dateTimePrefix = uniquePrefix(testInfo);
    testDomainName = dateTimePrefix + 'test-domain.com';
    testUser = specialUsers.deleteAndRestoreUser;
  });

  test.afterEach(async ({adminPage, server}, testInfo) => {
    if (testInfo.title.startsWith('ATC02-04-06.')) {
      await deleteAdminApi(adminPage, server).deleteTestDomain(testDomainName);
    }
  });

  test('ATC02-04-01. Open Domains Tab. All lists should be visible. @smoke @AdminTests @shallow', async ({adminPage}) => {
    const menu = domainsSideMenu(adminPage);
    await expect(menu.globalHeader, 'Global list header should be visible').toBeVisible();
    await expect(menu.detailsHeader, 'Details list header should be visible').toBeVisible();
    await expect(menu.manageHeader, 'Manage list header should be visible').toBeVisible();
  });

  test('ATC02-04-02. Click on Show Domains Button. Domains list dropdown should be visible @AdminTests @shallow', async ({
    adminPage,
    server,
  }) => {
    const menu = domainsSideMenu(adminPage);
    await menu.showDomainsButton.click();
    await expect(menu.domainOption(server.domain), 'Domains list dropdown should be visible').toBeVisible();
  });

  // Picking a domain opens its Accounts list (carbonio-admin-console-ui f98586127, "navigate to accounts view on
  // domain select").
  test('ATC02-04-03. Select first domain from dropdown. Domain accounts list should be visible @smoke @AdminTests @shallow', async ({
    adminPage,
    server,
  }) => {
    await domainsSideMenu(adminPage).selectDomain(server.domain);
    await expect(domainsAccountsList(adminPage).title, 'The domain accounts list should be visible').toBeVisible();
  });

  test('ATC02-04-04. Click on Domains tab. Domain list should be visible @smoke @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).domainsItem.click();
    await expect(domainsList(adminPage).domainsListTable, 'Domains list should be visible').toBeVisible();
  });

  test('ATC02-04-05. Delete and restore user account in domain', async ({adminPage, server}) => {
    test.fail(true, 'No Restore option in sidemenu');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.accountsItem.click();
    const accountsList = domainsAccountsList(adminPage);
    // A run where the restore fails leaves the account deleted: then fail in 5 s, before deleting anything.
    await accountsList.searchInput.fill(testUser);
    await expect(accountsList.accountRow(testUser), `Account ${testUser} should exist`).toBeVisible({
      timeout: 5_000,
    });
    await accountsList.chooseAccountName(testUser);
    await domainsUserNameModal(adminPage).deleteButton.click();
    await clickAndAwaitNotification(
      adminPage,
      domainsDeleteAccountModal(adminPage, testUser).deleteButton,
      notifications.accountRemoved,
    );
    await menu.restoreAccountItem.click();
    const restoreList = domainsRestoreAccountList(adminPage);
    await restoreList.selectDeletedAccount(testUser);
    await restoreList.nextButton.click();
    await restoreList.selectEmailAddressAndDomain(testUser.split('@')[0], server.domain);
    await restoreList.nextButton.click();
    await clickAndAwaitNotification(
      adminPage,
      restoreList.restoreAccountButton,
      notifications.accountRestoreQueued,
    );
    await menu.accountsItem.click();
    await accountsList.searchInput.click();
    await accountsList.searchInput.fill(testUser);
    await expect(accountsList.accountRow(testUser)).toBeVisible();
  });

  test('ATC02-04-06. Create LDAP domain and open account on this domain', async ({adminPage}) => {
    test.setTimeout(400_000);
    await createDomain(adminPage, testDomainName);
    const menu = domainsSideMenu(adminPage);
    await expect(menu.typeTheExactDomainNameInput).toHaveValue(testDomainName);
    await menu.accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountNamePartial(galsyncAccountName);
    const [mailPage] = await Promise.all([
      adminPage.context().waitForEvent('page'),
      domainsUserNameModal(adminPage).loginAsUserButton.click(),
    ]);
    await mailPage.waitForLoadState('domcontentloaded');
    await expect(sideSecondaryMailMenu(mailPage).inboxFolder, 'Mail page should be opened').toBeVisible({
      timeout: 60000,
    });
    await mailPage.close();
  });

  // The delegation tests use the fixed users test198 and test199.
  test.describe('Mailbox Delegation tests', {lock: 'delegate-users'}, () => {
    test.beforeEach(async ({userPage, secondUserPage}) => {
      await mailsApi(userPage).deleteMailsViaApi(delegatingUser);
      await mailsApi(secondUserPage).deleteMailsViaApi(delegatedUser);
    });

    test.afterEach(async ({adminPage, userPage, secondUserPage, server}) => {
      await mailsApi(userPage).deleteMailsViaApi(delegatingUser);
      await mailsApi(secondUserPage).deleteMailsViaApi(delegatedUser);
      const delegatedId = await accountApi(adminPage, server.domain).getAccountId(delegatedUser);
      await delegatesApi(adminPage).clearDelegateRights(delegatingUser, delegatedUser, delegatedId);
    });

    // The sent mail is looked for in Sent, so Save to sent must be on in the default COS.
    test(
      'ATC02-04-07. Delegate mailbox access and verify mail sending',
      {lock: 'default-cos-save-to-sent'},
      async ({adminPage, userPage, secondUserPage, server}) => {
        test.setTimeout(400_000);
        const cos = cosApi(adminPage, server.domain);
        await cos.enableCosToggle('default', cos.saveToSentToggle);
        await delegatesApi(adminPage).setDelegateReadAndSendAs(delegatingUser, delegatedUser);
        const menu = domainsSideMenu(adminPage);
        await menu.selectDomain(server.domain);
        await menu.accountsItem.click();
        await domainsAccountsList(adminPage).chooseAccountNamePartial(delegatingUser);
        await domainsUserNameModal(adminPage).delegatesTab.click();
        const delegatesTab = userNameDelegatesTab(adminPage);
        await expect(delegatesTab.readWriteSection(delegatedUser)).toBeVisible();
        await expect(delegatesTab.sendSection(delegatedUser)).toBeVisible();

        await userPage.goto('/');
        await ensureMailTabReady(userPage);
        await headerMenu(userPage).newItemButton.click();
        const compose = newMail(userPage);
        await compose.fill(delegatingUser, mailSubject, mailBody);
        await compose.sendButton.click();
        await waitForNotificationWithTextHidden(userPage, notifications.sendingMessage);
        await waitForNotificationWithTextHidden(userPage, notifications.messageSent);
        const senderMailMenu = sideSecondaryMailMenu(userPage);
        await senderMailMenu.sentFolder.click();
        const sentMail = mailsList(userPage).letterWithSubject(mailSubject);
        await repeatIfHidden(sentMail, async () => {
          await senderMailMenu.openSentFolder();
        });
        await expect(sentMail, 'Sent mail should be visible').toBeVisible();

        await secondUserPage.goto('/');
        await ensureMailTabReady(secondUserPage);
        const delegateMailMenu = sideSecondaryMailMenu(secondUserPage);
        await expect(delegateMailMenu.userNameDelegatedSection(delegatingUser)).toBeVisible();
        await delegateMailMenu.delegatedExpandFolderButton.click();
        await delegateMailMenu.delegatedInboxFolder.click();
        const delegatedMail = mailsList(secondUserPage).letterWithSubject(mailSubject);
        await repeatIfHidden(delegatedMail, async () => {
          await delegateMailMenu.delegatedInboxFolder.click();
        });
        await delegatedMail.click();
        await expect(mailDetails(secondUserPage).mainContainer, 'Delegated mail should be opened').toBeVisible();
      },
    );
  });

  // The quota tests change the quota of the test domain itself.
  test.describe('Domain Storage Quota tests', {lock: 'domain-quota'}, () => {
    test.beforeEach(async ({adminPage, server}) => {
      await deleteAdminApi(adminPage, server).deleteDomainQuota(server.domain);
    });

    test.afterEach(async ({adminPage, server}) => {
      await deleteAdminApi(adminPage, server).deleteDomainQuota(server.domain);
    });

    test('ATC02-04-08. Verify storage quota formatting with 1 GB limit', async ({adminPage, userPage, server}) => {
      const menu = domainsSideMenu(adminPage);
      await menu.selectDomain(server.domain);
      await menu.generalSettingsItem.click();
      const general = domainsGlobalGeneralSettings(adminPage);
      await general.maxQuotaPerAccountInput.fill('1');
      // Saving only the quota shows no snackbar: the console reports the quota request only when it fails
      // (apps/admin-ui-domains/src/services/use-set-domain-quota.ts). The save is proven by the request,
      // the form turning clean and the stored value.
      const quotaSaved = adminPage.waitForResponse(
        (response) =>
          response.request().method() === 'PUT' &&
          response.url().includes('/services/storages/admin/quota/config/domains/'),
      );
      await general.saveButton.click();
      expect((await quotaSaved).ok(), 'The quota request should succeed').toBe(true);
      await expect(general.saveButton, 'The form should have no unsaved changes').toBeHidden();
      expect(
        await baseAdminApi(adminPage, server.domain).getDomainQuotaLimit(),
        'The domain quota should be 1 GB in bytes',
      ).toBe(1024 ** 3);

      await userPage.goto('/');
      await ensureMailTabReady(userPage);
      const nav = sideMenu(userPage);
      await nav.openMenuTab(nav.settingsTab);
      await sideSecondarySettingsMenu(userPage).storageTab.click();
      const usage = settingsStorage(userPage).usage('1 GB');
      await reloadIfHidden(userPage, usage);
      await expect(usage).toBeVisible();
    });
  });

  test('ATC02-04-09. Verify "Global Address List" header title should be visible @shallow', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.globalAddressListItem.click();
    await expect(
      domainsGlobalAddressList(adminPage).title,
      '"Global Address List" header title should be visible',
    ).toBeVisible();
  });

  test('ATC02-04-10. Verify GAL action buttons should be visible @shallow', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.globalAddressListItem.click();
    const gal = domainsGlobalAddressList(adminPage);
    await expect(gal.createButton, 'Create button should be visible').toBeVisible();
    await expect(gal.reSyncButton, 'Re-Sync button should be visible').toBeVisible();
    await expect(gal.deleteButton, 'Delete button should be visible').toBeVisible();
  });

  test('ATC02-04-11. Verify GAL Sync Accounts table should be visible @shallow', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.globalAddressListItem.click();
    await expect(
      domainsGlobalAddressList(adminPage).galSyncAccountsTable,
      'GAL Sync Accounts table should be visible',
    ).toBeVisible();
  });

  test('ATC02-04-12. Verify all inputs are populated with default values @shallow', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.globalAddressListItem.click();
    await domainsGlobalAddressList(adminPage).checkDefaultInputValues();
  });

  test('ATC02-04-13. Verify "CHANGE TO" dropdown list should be visible @shallow', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.globalAddressListItem.click();
    const gal = domainsGlobalAddressList(adminPage);
    await gal.changeToDropdown.click();
    await expect(gal.changeToMenu, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC02-04-14. Verify "Interval" dropdown list should be visible @shallow', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.globalAddressListItem.click();
    const gal = domainsGlobalAddressList(adminPage);
    await gal.intervalDropdown.click();
    await expect(gal.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });
});
