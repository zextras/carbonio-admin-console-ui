import {expect} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab, reloadIfHidden} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {toggleApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/ToggleAPI';
import {adminHeaderMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/AdminHeaderMenu';
import {adminSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/AdminSideMenu';
import {delegatedDomainAdmins} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DelegatedDomainAdmins';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {createDomain} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsCreateTab';
import {domainsDelegatedAdminsModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsDelegatedAdminsModal';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsUserNameModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsUserNameModal';
import {userNameAdministrationTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameAdministrationTab';
import {userNameGeneralTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameGeneralTab';
import {adminLoginPage} from '../../../ApplicationLogic/Admin/AdminUILogic/Pages/AdminLoginPage';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {sideSecondaryMailMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import projectsData from '../../../TestData/PlaywrightProjectsData.json';
import {adminSuite} from '../../allure';
import {test as base} from '../../fixtures';
import {specialUsers} from '../../specialUsers';
import {uniquePrefix} from '../../uniquePrefix';
import {LoginAsUserUnavailable} from '../knownIssues';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'domains');
    await use(adminPage);
  },
});

test.describe('Admin. Domains tests. @AdminTests', () => {
  let dateTimePrefix: string;
  let testDomainName: string;
  let testDomainNameForLogin: string;
  const adminPassword = projectsData.adminUsers.zextras.password;
  const galsyncAccountName = 'galsync';

  const ToggleNames = {
    delegatedAdministration: 'Delegated administration',
  };

  const RoleNames = {
    delegatedAdmin: 'Delegated Admin',
    delegatedAdmins: 'delegated_admins',
  };

  const ApiToggleNames = {
    delegatedAdminAccount: 'zimbraIsDelegatedAdminAccount',
  };

  test.beforeEach(({}, testInfo) => {
    dateTimePrefix = uniquePrefix(testInfo);
    testDomainName = dateTimePrefix + 'test-domain.com';
    testDomainNameForLogin = 'galsync@' + dateTimePrefix + 'test-domain.com';
    adminSuite('domains');
  });

  test.afterEach(async ({adminPage, server}, testInfo) => {
    // ATC02-06-07 is the only test here that creates a domain; it deletes it here. The console
    // is left first: logged in as the delegated admin, it renews that session in the background
    // and would overwrite the admin cookie the deletion restores.
    if (testInfo.title.startsWith('ATC02-06-07.')) {
      await adminPage.goto('about:blank');
      await deleteAdminApi(adminPage, server).deleteTestDomain(testDomainName);
    }
  });

  test('ATC02-06-01. Verify delegated domain admin is visible in the accounts list', async ({adminPage, server}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.delegatedDomainAdminsItem.click();
    await expect(delegatedDomainAdmins(adminPage).accountRow(server.domain).first()).toBeVisible();
  });

  // The server mixes up the replies of two initDomainForDelegation calls at the same time: one
  // reports the other's domain. ATC02-06-02 and ATC02-06-07 are the tests that call it.
  test(
    'ATC02-06-02. Verify notification appears after domain is initialized for delegation',
    {lock: 'domain-delegation'},
    async ({adminPage, server}) => {
      const menu = domainsSideMenu(adminPage);
      await menu.selectDomain(server.domain);
      await menu.delegatedDomainAdminsItem.click();
      await clickAndAwaitNotification(
        adminPage,
        delegatedDomainAdmins(adminPage).initDomainButton,
        notifications.domainInitializedForDelegation(server.domain),
      );
    },
  );

  test('ATC02-06-03 Verify delegated domain admin modal opens when clicking on an account', async ({
    adminPage,
    server,
  }) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.delegatedDomainAdminsItem.click();
    await delegatedDomainAdmins(adminPage).accountRow(server.domain).first().click();
    await expect(domainsDelegatedAdminsModal(adminPage).mainContainer).toBeVisible();
  });

  test('ATC02-06-04. Verify access to Carbonio through Login as user after selecting domain', async ({
    adminPage,
    server,
  }) => {
    test.fixme(true, LoginAsUserUnavailable);
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.delegatedDomainAdminsItem.click();
    await delegatedDomainAdmins(adminPage).accountRow(server.domain).first().click();
    const [mailPage] = await Promise.all([
      adminPage.context().waitForEvent('page'),
      domainsUserNameModal(adminPage).loginAsUserButton.click(),
    ]);
    await mailPage.waitForLoadState('domcontentloaded');
    await expect(sideSecondaryMailMenu(mailPage).userAccountSection, 'Mail page should be opened').toBeVisible(
      {timeout: 60000},
    );
    await mailPage.close();
  });

  test.describe('Admin. Domains tests. @AdminTests', () => {
    test.beforeEach(async ({adminPage, server, accounts}) => {
      await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
        accounts.second.login,
        ApiToggleNames.delegatedAdminAccount,
      );
    });

    test.afterEach(async ({adminPage, server, accounts}) => {
      await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
        accounts.second.login,
        ApiToggleNames.delegatedAdminAccount,
      );
    });

    test('ATC02-06-05. Verify enabling delegated admin status for a domain account and confirm role update', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const menu = domainsSideMenu(adminPage);
      await menu.selectDomain(server.domain);
      await menu.accountsItem.click();
      const accountsList = domainsAccountsList(adminPage);
      await accountsList.chooseAccountName(accounts.second.login);
      const userModal = domainsUserNameModal(adminPage);
      await userModal.administrationTab.click();
      const adminTab = userNameAdministrationTab(adminPage);
      await adminTab.disabledSwitch(ToggleNames.delegatedAdministration).click();
      await adminTab.selectDomain(server.domain);
      await adminTab.selectRole(RoleNames.delegatedAdmin);
      await clickAndAwaitNotification(adminPage, userModal.saveButton, notifications.changesSavedSucessfully);
      await userModal.closeModalButton.click();
      await expect(accountsList.accountRole('DelegatedAdmin')).toBeVisible();
    });

    test('ATC02-06-06. Verify enabling delegated admin status and confirming account visibility in Delegated Domain Admins list', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const menu = domainsSideMenu(adminPage);
      await menu.selectDomain(server.domain);
      await menu.accountsItem.click();
      await domainsAccountsList(adminPage).chooseAccountName(accounts.second.login);
      const userModal = domainsUserNameModal(adminPage);
      await userModal.administrationTab.click();
      const adminTab = userNameAdministrationTab(adminPage);
      await adminTab.disabledSwitch(ToggleNames.delegatedAdministration).click();
      await adminTab.selectDomain(server.domain);
      await adminTab.selectRole(RoleNames.delegatedAdmin);
      await clickAndAwaitNotification(adminPage, userModal.saveButton, notifications.changesSavedSucessfully);
      await userModal.closeModalButton.click();
      await menu.delegatedDomainAdminsItem.click();
      await expect(delegatedDomainAdmins(adminPage).accountRow(accounts.second.login)).toBeVisible();
    });
  });

  test(
    'ATC02-06-07. Create domain, set up delegated admin, and verify restricted access',
    {lock: 'domain-delegation'},
    async ({adminPage, server}) => {
      await createDomain(adminPage, testDomainName);
      const menu = domainsSideMenu(adminPage);
      await menu.delegatedDomainAdminsItem.click();
      await clickAndAwaitNotification(
        adminPage,
        delegatedDomainAdmins(adminPage).initDomainButton,
        notifications.domainInitializedForDelegation(testDomainName),
      );
      await menu.accountsItem.click();
      await domainsAccountsList(adminPage).chooseAccountNamePartial(galsyncAccountName);
      await userNameGeneralTab(adminPage).enterPassword(adminPassword);
      const userModal = domainsUserNameModal(adminPage);
      await clickAndAwaitNotification(adminPage, userModal.saveButton, notifications.userPasswordSet);
      await userModal.administrationTab.click();
      await toggleApi(adminPage, server.domain).disableToggle(ApiToggleNames.delegatedAdminAccount);
      const adminTab = userNameAdministrationTab(adminPage);
      await reloadIfHidden(adminPage, adminTab.disabledSwitch(ToggleNames.delegatedAdministration));
      await adminTab.disabledSwitch(ToggleNames.delegatedAdministration).click();
      await adminTab.selectDomain(testDomainName);
      await adminTab.selectRole(RoleNames.delegatedAdmin);
      await clickAndAwaitNotification(adminPage, userModal.saveButton, notifications.changesSavedSucessfully);
      await userModal.closeModalButton.click();
      const header = adminHeaderMenu(adminPage);
      await header.accountMenuButton.click();
      await header.accountMenuLogout.click();
      await adminLoginPage(adminPage).login(testDomainNameForLogin, adminPassword);
      const sideMenu = adminSideMenu(adminPage);
      await expect(sideMenu.classOfServiceTab).not.toBeVisible();
      await expect(sideMenu.subscriptionTab).not.toBeVisible();
    },
  );

  test('ATC02-06-08. Verify assigning and removing delegated administration rights for a domain account', async ({
    adminPage,
    server,
  }) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(specialUsers.delegateUser);
    await domainsUserNameModal(adminPage).administrationTab.click();
    const adminTab = userNameAdministrationTab(adminPage);
    await adminTab.disabledSwitch(ToggleNames.delegatedAdministration).click();
    await adminTab.selectDomain(server.domain);
    await adminTab.selectRole(RoleNames.delegatedAdmin);
    await clickAndAwaitNotification(adminPage, adminTab.addButton, notifications.changesSavedSucessfully);
    await expect(adminTab.delegatedAdminTableCell(RoleNames.delegatedAdmins)).toBeVisible();
    await expect(adminTab.delegatedAdminTableCell(server.domain)).toBeVisible();
    await clickAndAwaitNotification(adminPage, adminTab.removeAllButton, notifications.userRightDeleted);
    await expect(adminTab.delegatedAdminTableCell(RoleNames.delegatedAdmins)).not.toBeVisible();
    await expect(adminTab.delegatedAdminTableCell(server.domain)).not.toBeVisible();
  });
});
