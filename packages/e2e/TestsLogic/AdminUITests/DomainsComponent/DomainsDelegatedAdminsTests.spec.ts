import {expect, type Page, type Response} from '@playwright/test';
import {clickAndAwaitNotification, escapeRegExp, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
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
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {sideSecondaryMailMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import projectsData from '../../../TestData/PlaywrightProjectsData.json';
import {hideDevTools} from '../../devServer';
import {test as base, type Server} from '../../fixtures';
import {adminStorageState, adminToken} from '../../sessions';
import {specialUsers} from '../../specialUsers';
import {EndUserAppLoadTimeout} from '../../timeouts';
import {uniquePrefix} from '../../uniquePrefix';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'domains');
    await use(adminPage);
  },
});

type EffectiveRightsTarget = {
  type: string;
  all?: Array<{right?: Array<unknown>; getAttrs?: Array<{all?: boolean}>; setAttrs?: Array<{all?: boolean}>}>;
};

// The rights the console reads to add the COS entry (rights on COS) and the Subscription entry (rights on the
// global config) to its menu (admin console apps/admin-ui-cos/src/utils/check-rights.ts checkShowCOS,
// packages/ui-shared/src/react-query/use-rights.ts useHasAllRights). A refused request grants none.
async function cosOrConfigRightsGranted(response: Response): Promise<Array<string>> {
  if (!response.ok()) return [];
  const body = await response.json();
  const targets: Array<EffectiveRightsTarget> = body.Body?.GetAllEffectiveRightsResponse?.target ?? [];
  return targets
    .filter((target) => target.type === 'cos' || target.type === 'config')
    .filter((target) =>
      target.all?.some((rights) => rights.right?.length || rights.getAttrs?.[0]?.all || rights.setAttrs?.[0]?.all),
    )
    .map((target) => target.type);
}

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

  test('ATC02-06-01. Verify delegated domain admin is visible in the accounts list @shallow', async ({adminPage, server, admin}) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.delegatedDomainAdminsItem.click();
    // The console admin administers the test domain, so it is listed among the domain's admins.
    await expect(
      delegatedDomainAdmins(adminPage).accountRow(admin.login),
      'The domain admin should be listed',
    ).toBeVisible();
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

  test('ATC02-06-03 Verify delegated domain admin modal opens when clicking on an account @shallow', async ({
    adminPage,
    server,
    admin,
  }) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.delegatedDomainAdminsItem.click();
    await delegatedDomainAdmins(adminPage).accountRow(admin.login).click();
    await expect(domainsDelegatedAdminsModal(adminPage).mainContainer).toBeVisible();
  });

  test('ATC02-06-04. Verify access to Carbonio through Login as user after selecting domain', async ({
    adminPage,
    server,
    admin,
  }) => {
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.delegatedDomainAdminsItem.click();
    await delegatedDomainAdmins(adminPage).accountRow(admin.login).click();
    const [mailPage] = await Promise.all([
      adminPage.context().waitForEvent('page'),
      domainsUserNameModal(adminPage).loginAsUserButton.click(),
    ]);
    await mailPage.waitForLoadState('domcontentloaded');
    await expect(sideSecondaryMailMenu(mailPage).userAccountSection, 'Mail page should be opened').toBeVisible(
      {timeout: EndUserAppLoadTimeout},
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
    async ({adminPage, browser, server}) => {
      await createDomain(adminPage, testDomainName);
      const menu = domainsSideMenu(adminPage);
      await menu.delegatedDomainAdminsItem.click();
      await clickAndAwaitNotification(
        adminPage,
        delegatedDomainAdmins(adminPage).initDomainButton,
        notifications.domainInitializedForDelegation(testDomainName),
      );
      // The account starts as no delegated admin; set over SOAP before its modal opens, which reads it.
      await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
        testDomainNameForLogin,
        ApiToggleNames.delegatedAdminAccount,
      );
      await menu.accountsItem.click();
      await domainsAccountsList(adminPage).chooseAccountNamePartial(galsyncAccountName);
      await userNameGeneralTab(adminPage).enterPassword(adminPassword);
      const userModal = domainsUserNameModal(adminPage);
      await clickAndAwaitNotification(adminPage, userModal.saveButton, notifications.userPasswordSet);
      await userModal.administrationTab.click();
      const adminTab = userNameAdministrationTab(adminPage);
      await adminTab.disabledSwitch(ToggleNames.delegatedAdministration).click();
      await adminTab.selectDomain(testDomainName);
      await adminTab.selectRole(RoleNames.delegatedAdmin);
      await clickAndAwaitNotification(adminPage, userModal.saveButton, notifications.changesSavedSucessfully);
      await userModal.closeModalButton.click();

      // The delegated admin signs in over the admin SOAP API, as the adminPage fixture does: the login page
      // cannot finish a login in the test browser ("Error connecting to Credential Management service"), and
      // the admin AuthRequest fails unless the account really is an admin.
      const token = await adminToken(server, {login: testDomainNameForLogin, password: adminPassword});
      const delegatedAdminPage = await browser.newPage({
        baseURL: server.adminUiUrl,
        storageState: adminStorageState(server, token),
      });
      await hideDevTools(delegatedAdminPage, server);
      try {
        // The COS and Subscription entries are added to the menu only when the GetAllEffectiveRights response
        // grants rights on COS or on the global config (apps/admin-ui-cos/src/app.tsx,
        // apps/admin-ui-subscription/src/app.tsx). That response is what keeps them out, so it is checked
        // first; then the menu, once rendered, must not list them. For a delegated admin the request is
        // currently refused (permission denied: checkRightUsr), and its retries get the same answer.
        const rightsAnswered = delegatedAdminPage.waitForResponse((response) =>
          response.url().includes('GetAllEffectiveRights'),
        );
        await delegatedAdminPage.goto(`/${projectsData.baseURL.adminEndpoint}`);
        expect(
          await cosOrConfigRightsGranted(await rightsAnswered),
          'The delegated admin should get no rights on COS or on the global config',
        ).toEqual([]);
        // The header shortens long account names ("galsync@0206...test-..."), so only their start is matched.
        await expect(
          adminHeaderMenu(delegatedAdminPage).signedInAccount(new RegExp(`^${escapeRegExp(`${galsyncAccountName}@${dateTimePrefix}`)}`)),
          'The console should be signed in as the delegated admin',
        ).toBeVisible();
        const sideMenu = adminSideMenu(delegatedAdminPage);
        await expect(sideMenu.domainsTab, 'The delegated admin should see the Domains tab').toBeVisible();
        await expect(sideMenu.classOfServiceTab, 'The COS tab should not be shown to a delegated admin').toHaveCount(0);
        await expect(
          sideMenu.subscriptionTab,
          'The Subscription tab should not be shown to a delegated admin',
        ).toHaveCount(0);
      } finally {
        await delegatedAdminPage.context().close();
      }
    },
  );

  // test198 is also the delegating account of AccountDelegatesTests and the Mailbox Delegation tests.
  test.describe('Delegated administration rights of test198', {lock: 'delegate-users'}, () => {
    // The test adds the rights and removes them in its body; the hooks remove them too, so a test that fails in
    // between does not leave test198 a delegated admin (and its switch on) for the next test or run.
    async function resetDelegateUser(adminPage: Page, server: Server) {
      const api = accountApi(adminPage, server.domain);
      await api.disableAccountConfigurationToggle(specialUsers.delegateUser, ApiToggleNames.delegatedAdminAccount);
      await api.removeFromAdminGroups(specialUsers.delegateUser);
    }

    test.beforeEach(async ({adminPage, server}) => {
      await resetDelegateUser(adminPage, server);
    });

    test.afterEach(async ({adminPage, server}) => {
      await resetDelegateUser(adminPage, server);
    });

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
      await expect(adminTab.delegatedAdminTableCell(RoleNames.delegatedAdmins)).toBeHidden();
      await expect(adminTab.delegatedAdminTableCell(server.domain)).toBeHidden();
    });
  });
});
