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
import {test as base} from '../../fixtures';
import {specialUsers} from '../../specialUsers';
import {accountsForWorker} from '../../testAccounts';
import {EndUserAppLoadTimeout, MailDeliveryTimeout} from '../../timeouts';
import {ensureMailTabReady} from '../../uiHelpers/mailTabHelpers';
import {uniquePrefix} from '../../uniquePrefix';

// The delegation tests use two fixed accounts: test198 delegates its mailbox to test199.
const test = base.extend<{newDomainName: string}>({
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

  newDomainName: async ({adminPage, server}, use, testInfo) => {
    const name = `${uniquePrefix(testInfo)}test-domain.com`;
    await use(name);
    await deleteAdminApi(adminPage, server).deleteTestDomain(name);
  },
});

test.describe('Admin. Domains tests.', () => {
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

  test('ATC02-04-01. Open Domains Tab. All lists should be visible. @smoke @shallow', async ({adminPage}) => {
    const menu = domainsSideMenu(adminPage);
    await expect(menu.globalHeader, 'Global list header should be visible').toBeVisible();
    await expect(menu.detailsHeader, 'Details list header should be visible').toBeVisible();
    await expect(menu.manageHeader, 'Manage list header should be visible').toBeVisible();
  });

  // The list shows the domains only while the search finds at most 20 (ATC02-04-15 covers more), and a server may
  // have more: the text filters the list to the test domain. Typing opens the list and Escape closes it keeping the
  // text, so the click is what opens it again.
  test('ATC02-04-02. Click on Show Domains Button. Domains list dropdown should be visible @shallow', async ({
    adminPage,
    server,
  }) => {
    const menu = domainsSideMenu(adminPage);
    await menu.typeTheExactDomainNameInput.fill(server.domain);
    await menu.typeTheExactDomainNameInput.press('Escape');
    await expect(menu.domainsDropdown, 'Domains list dropdown should be closed').toBeHidden();
    await menu.showDomainsButton.click();
    await expect(menu.domainOption(server.domain), 'Domains list dropdown should be visible').toBeVisible();
  });

  test.describe('More than 20 domains', () => {
    let manyDomains: Array<string> = [];

    test.afterEach(async ({adminPage, server}) => {
      const api = deleteAdminApi(adminPage, server);
      for (const name of manyDomains) {
        await api.deleteTestDomain(name);
      }
      manyDomains = [];
    });

    // Over 20 found domains the list shows a hint in their place (MAX_DOMAIN_DISPLAY in admin console
    // apps/admin-ui-domains/src/views/sidebar/components/domain-search-dropdown.tsx). The test creates 21 domains
    // of its own, so the hint shows however many the server already has.
    test('ATC02-04-15. Click on Show Domains Button with more than 20 domains. The list should ask to type a filter', async ({
      adminPage,
      server,
    }, testInfo) => {
      const prefix = uniquePrefix(testInfo);
      manyDomains = Array.from({length: 21}, (_, index) => `${prefix}n${index}test-domain.com`);
      const api = baseAdminApi(adminPage, server.domain);
      for (const name of manyDomains) {
        await api.createDomain(name);
      }
      // The side menu searched the domains when the tab opened, before these existed.
      await adminPage.reload();

      const menu = domainsSideMenu(adminPage);
      await menu.showDomainsButton.click();
      await expect(menu.manyDomainsHint, 'The list should ask to type a filter').toBeVisible();
      await expect(menu.domainOption(manyDomains[0]), 'The list should not show the domains').toBeHidden();
    });
  });

  // Picking a domain opens its Accounts list (carbonio-admin-console-ui f98586127, "navigate to accounts view on
  // domain select").
  test('ATC02-04-03. Select first domain from dropdown. Domain accounts list should be visible @smoke @shallow', async ({
    adminPage,
    server,
  }) => {
    await domainsSideMenu(adminPage).selectDomain(server.domain);
    await expect(domainsAccountsList(adminPage).title, 'The domain accounts list should be visible').toBeVisible();
  });

  test('ATC02-04-04. Click on Domains tab. Domain list should be visible @smoke @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).domainsItem.click();
    await expect(domainsList(adminPage).domainsListTable, 'Domains list should be visible').toBeVisible();
  });

  test.describe('Deleted account', () => {
    // The test deletes test162, and only the restore under test brings it back: recreate it, as the setup
    // does, when it is missing (the known issue stops the test before the restore).
    test.afterEach(async ({adminPage, server}) => {
      const api = accountApi(adminPage, server.domain);
      if (!(await api.accountExists(testUser))) {
        await api.createAccount(testUser, specialUsers.password, `Test ${testUser.split('@')[0].replace(/^test/, '')}`);
      }
    });

    test('ATC02-04-05. Delete and restore user account in domain', async ({adminPage, server}) => {
      test.fail(true, 'The list of deleted accounts in Restore Account never loads, so its filter stays disabled');
      const menu = domainsSideMenu(adminPage);
      await menu.selectDomain(server.domain);
      await menu.accountsItem.click();
      const accountsList = domainsAccountsList(adminPage);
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
  });

  test('ATC02-04-06. Create LDAP domain and open account on this domain', async ({adminPage}) => {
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
      timeout: EndUserAppLoadTimeout,
    });
    await mailPage.close();
  });

  // The delegation tests use the fixed users test198 and test199.
  test.describe('Mailbox Delegation tests', {lock: 'delegate-users'}, () => {
    test.beforeEach(async ({userPage, secondUserPage}) => {
      await mailsApi(userPage).deleteMailsViaApi(delegatingUser);
      await mailsApi(secondUserPage).deleteMailsViaApi(delegatedUser);
    });

    test.afterEach(async ({adminPage, userPage, secondUserPage}) => {
      await mailsApi(userPage).deleteMailsViaApi(delegatingUser);
      await mailsApi(secondUserPage).deleteMailsViaApi(delegatedUser);
      await delegatesApi(adminPage).clearDelegateRights(delegatingUser, delegatedUser);
    });

    // The sent mail is looked for in Sent, so Save to sent must be on in the default COS.
    test(
      'ATC02-04-07. Delegate mailbox access and verify mail sending',
      {lock: 'default-cos-save-to-sent'},
      async ({adminPage, userPage, secondUserPage, server}) => {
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
        await compose.send();
        // The copy lands in Sent within moments of the send response: wait for it over SOAP before the folder opens.
        await expect.poll(() => mailsApi(userPage).countMessages(`in:sent subject:"${mailSubject}"`)).toBe(1);
        const senderMailMenu = sideSecondaryMailMenu(userPage);
        await senderMailMenu.sentFolder.click();
        await expect(mailsList(userPage).letterWithSubject(mailSubject), 'Sent mail should be visible').toBeVisible();

        // The mail was sent to the delegating account itself: wait for it in its Inbox over SOAP before the
        // delegate opens that folder.
        await expect
          .poll(() => mailsApi(userPage).countMessages(`in:inbox subject:"${mailSubject}"`), {
            message: 'The mail should arrive in the Inbox of the delegating account',
            timeout: MailDeliveryTimeout,
          })
          .toBe(1);
        await secondUserPage.goto('/');
        await ensureMailTabReady(secondUserPage);
        const delegateMailMenu = sideSecondaryMailMenu(secondUserPage);
        await expect(delegateMailMenu.userNameDelegatedSection(delegatingUser)).toBeVisible();
        await delegateMailMenu.delegatedExpandFolderButton(delegatingUser).click();
        await delegateMailMenu.delegatedInboxFolder(delegatingUser).click();
        const delegatedMail = mailsList(secondUserPage).letterWithSubject(mailSubject);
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
      await expect(usage).toBeVisible();
    });

    test('ATC02-04-16. Set a domain quota of 1.1 GB. It should be saved as whole bytes and shown as typed', async ({
      adminPage,
      server,
    }) => {
      const menu = domainsSideMenu(adminPage);
      const general = domainsGlobalGeneralSettings(adminPage);
      await menu.selectDomain(server.domain);
      await menu.generalSettingsItem.click();
      await expect(general.maxQuotaPerAccountInput, 'The domain should have no quota').toHaveValue('');

      await general.maxQuotaPerAccountInput.pressSequentially('1.1');
      await general.saveButton.click();

      await expect
        .poll(() => baseAdminApi(adminPage, server.domain).getDomainQuotaLimit(), 'The quota should be saved')
        .toBe(Math.round(1.1 * 1024 ** 3));
      await expect(general.saveButton, 'The form should have no unsaved changes').toBeHidden();
      await adminPage.reload();
      await expect(general.maxQuotaPerAccountInput, 'The saved quota should be shown').toHaveValue('1.1');
    });
  });

  test('ATC02-04-17. Create a domain with a quota of 1.1 GB. The quota should be saved as whole bytes', async ({
    adminPage,
    server,
    newDomainName,
  }) => {
    await createDomain(adminPage, newDomainName, '1.1');

    expect(
      await baseAdminApi(adminPage, server.domain).getDomainAttribute(newDomainName, 'zimbraMailDomainQuota'),
      'The domain should be created with the typed quota',
    ).toBe(String(Math.round(1.1 * 1024 ** 3)));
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
