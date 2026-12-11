import { test, BaseTest } from "../../BaseTest";
import { expect } from "@playwright/test";
import { notifications } from "../../../ApplicationLogic/Application/appData/appConstants";
import { specialUsers } from "../../specialUsers";
import { AdminPageManager } from "../../../ApplicationLogic/Admin/AdminUILogic/Pages/AdminPageManager";
import { PageManager } from "../../../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager";
import { LoginAsUserUnavailable } from "../knownIssues";

test.describe("Admin. Domains tests. @AdminTests", async () => {
  let dateTimePrefix: string;
  let testDomainName: string;
  let testDomainNameForLogin: string;
  const adminPassword = BaseTest.playwrightProjectsData.adminUsers.zextras.password;
  const galsyncAccountName = "galsync";

  const ToggleNames = {
    delegatedAdministration: "Delegated administration",
  };

  const RoleNames = {
    delegatedAdmin: "Delegated Admin",
    delegatedAdmins: "delegated_admins",
  };

  const ApiToggleNames = {
    delegatedAdminAccount: "zimbraIsDelegatedAdminAccount",
  };

  test.beforeEach(async ({ adminPageManager, adminApiManager}, testInfo) => {
    dateTimePrefix = BaseTest.getUniquePrefix(testInfo);
    testDomainName = dateTimePrefix + "test-domain.com";
    testDomainNameForLogin = "galsync@" + dateTimePrefix + "test-domain.com";
    BaseTest.setAdminSuite.domains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
  });

  test.afterEach(async ({ adminPage, adminApiManager }, testInfo) => {
    // ATC02-06-07 is the only test here that creates a domain; it deletes it here. The console
    // is left first: logged in as the delegated admin, it renews that session in the background
    // and would overwrite the admin cookie the deletion restores.
    if (testInfo.title.startsWith('ATC02-06-07.')) {
      await adminPage.goto('about:blank');
      await adminApiManager.deleteAdminAPI.DeleteTestDomain(testDomainName);
    }
    await adminPage.close();
  });

  async function CreateDomain(adminPageManager: AdminPageManager, domainName: string) {
    await adminPageManager.domainsSideMenu.Buttons.CreateButton.click();
    await adminPageManager.domainsSideMenu.Buttons.CreateNewDomainButton.click();
    await adminPageManager.domainsCreateTab.Textboxes.DomainName.fill(domainName);
    await adminPageManager.domainsCreateTab.Buttons.Next.click();
    await adminPageManager.domainsCreateTab.Textboxes.GALFolderName.waitFor();
    await adminPageManager.domainsCreateTab.Buttons.Next.click();
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsCreateTab.Buttons.Create, notifications.itemCreated(domainName));
  }

  test("ATC02-06-01. Verify delegated domain admin is visible in the accounts list", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.DelegatedDomainAdmins.click();
    await expect(adminPageManager.delegatedDomainAdmins.Elements.AccountRow(BaseTest.domain).first()).toBeVisible();
  });

  // The server mixes up the replies of two initDomainForDelegation calls at the same time: one
  // reports the other's domain. ATC02-06-02 and ATC02-06-07 are the tests that call it.
  test("ATC02-06-02. Verify notification appears after domain is initialized for delegation", {lock: "domain-delegation"}, async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.DelegatedDomainAdmins.click();
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.delegatedDomainAdmins.Buttons.InitDomain, notifications.domainInitializedForDelegation(BaseTest.domain));
  });

  test("ATC02-06-03 Verify delegated domain admin modal opens when clicking on an account", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.DelegatedDomainAdmins.click();
    await adminPageManager.delegatedDomainAdmins.Elements.AccountRow(BaseTest.domain).first().click();
    await expect(adminPageManager.domainsDelegatedAdminsModal.Containers.MainContainer).toBeVisible();
  });

  test("ATC02-06-04. Verify access to Carbonio through Login as user after selecting domain", async ({ adminPageManager }) => {
    test.fixme(true, LoginAsUserUnavailable);
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.DelegatedDomainAdmins.click();
    await adminPageManager.delegatedDomainAdmins.Elements.AccountRow(BaseTest.domain).first().click();
    const [mailPage] = await Promise.all([
      adminPageManager.page.context().waitForEvent('page'),
      adminPageManager.domainsUserNameModal.Buttons.LoginAsUser.click(),
    ]);
    await mailPage.waitForLoadState('domcontentloaded');
    const mailPageManager = new PageManager(mailPage);
    await expect(mailPageManager.sideSecondaryMailMenu.Elements.UserAccountSection, 'Mail page should be opened').toBeVisible({timeout: 60000});
    await mailPage.close();
  });

  test.describe("Admin. Domains tests. @AdminTests", async () => {
    test.beforeEach(async ({ adminApiManager, pageManager }) => {
      await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.secondUser.login, ApiToggleNames.delegatedAdminAccount);
    });
    test.afterEach(async ({ adminApiManager, pageManager }) => {
      await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.secondUser.login, ApiToggleNames.delegatedAdminAccount);
    });

    test("ATC02-06-05. Verify enabling delegated admin status for a domain account and confirm role update", async ({ adminPageManager, adminApiManager, pageManager }) => {
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
      await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.secondUser.login);
      await adminPageManager.domainsUserNameModal.Tabs.Administration.click();
      await adminPageManager.userNameAdministrationTab.ToggleButtons.Disabled(ToggleNames.delegatedAdministration).click();
      await adminPageManager.userNameAdministrationTab.SelectDomain(BaseTest.domain);
      await adminPageManager.userNameAdministrationTab.SelectRole(RoleNames.delegatedAdmin);
      await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.changesSavedSucessfully);
      await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();
      await expect(adminPageManager.domainsAccountsList.Elements.AccountRole("DelegatedAdmin")).toBeVisible();
    });

    test("ATC02-06-06. Verify enabling delegated admin status and confirming account visibility in Delegated Domain Admins list", async ({ adminPageManager, adminApiManager, pageManager }) => {
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
      await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.secondUser.login);
      await adminPageManager.domainsUserNameModal.Tabs.Administration.click();
      await adminPageManager.userNameAdministrationTab.ToggleButtons.Disabled(ToggleNames.delegatedAdministration).click();
      await adminPageManager.userNameAdministrationTab.SelectDomain(BaseTest.domain);
      await adminPageManager.userNameAdministrationTab.SelectRole(RoleNames.delegatedAdmin);
      await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.changesSavedSucessfully);
      await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();
      await adminPageManager.domainsSideMenu.List.Manage.DelegatedDomainAdmins.click();
      await expect(adminPageManager.delegatedDomainAdmins.Elements.AccountRow(BaseTest.secondUser.login)).toBeVisible();
    });
  });

  test("ATC02-06-07. Create domain, set up delegated admin, and verify restricted access", {lock: "domain-delegation"}, async ({ adminPageManager, adminApiManager }) => {
    await CreateDomain(adminPageManager, testDomainName);
    await adminPageManager.domainsSideMenu.List.Manage.DelegatedDomainAdmins.click();
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.delegatedDomainAdmins.Buttons.InitDomain, notifications.domainInitializedForDelegation(testDomainName));
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountNamePartial(galsyncAccountName);
    await adminPageManager.userNameGeneralTab.EnterPassword(adminPassword);
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.userPasswordSet);
    await adminPageManager.domainsUserNameModal.Tabs.Administration.click();
    await adminApiManager.toggleAPI.disableToggle(ApiToggleNames.delegatedAdminAccount);
    await adminPageManager.baseAdminPage.DoReloadIfElementIsHidden(adminPageManager.userNameAdministrationTab.ToggleButtons.Disabled(ToggleNames.delegatedAdministration));
    await adminPageManager.userNameAdministrationTab.ToggleButtons.Disabled(ToggleNames.delegatedAdministration).click();
    await adminPageManager.userNameAdministrationTab.SelectDomain(testDomainName);
    await adminPageManager.userNameAdministrationTab.SelectRole(RoleNames.delegatedAdmin);
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.changesSavedSucessfully);
    await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();
    await adminPageManager.adminHeaderMenu.Buttons.AccountMenu.click();
    await adminPageManager.adminHeaderMenu.AccountMenu.Logout.click();
    await adminPageManager.adminLoginPage.Login(testDomainNameForLogin, adminPassword);
    await expect(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService).not.toBeVisible();
    await expect(adminPageManager.adminSideMenu.SideMenuTabs.Subscription).not.toBeVisible();
  });

  test("ATC02-06-08. Verify assigning and removing delegated administration rights for a domain account", async ({ adminPageManager }) => {
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
      await adminPageManager.domainsAccountsList.ChooseAccountName(specialUsers.delegateUser);
      await adminPageManager.domainsUserNameModal.Tabs.Administration.click();
      await adminPageManager.userNameAdministrationTab.ToggleButtons.Disabled(ToggleNames.delegatedAdministration).click();
      await adminPageManager.userNameAdministrationTab.SelectDomain(BaseTest.domain);
      await adminPageManager.userNameAdministrationTab.SelectRole(RoleNames.delegatedAdmin);
      await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.userNameAdministrationTab.Buttons.Add, notifications.changesSavedSucessfully);
      await expect(adminPageManager.userNameAdministrationTab.Elements.DelegatedAdminTableCell(RoleNames.delegatedAdmins)).toBeVisible();
      await expect(adminPageManager.userNameAdministrationTab.Elements.DelegatedAdminTableCell(BaseTest.domain)).toBeVisible();
      await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.userNameAdministrationTab.Buttons.RemoveAll, notifications.userRightDeleted);
      await expect(adminPageManager.userNameAdministrationTab.Elements.DelegatedAdminTableCell(RoleNames.delegatedAdmins)).not.toBeVisible();
      await expect(adminPageManager.userNameAdministrationTab.Elements.DelegatedAdminTableCell(BaseTest.domain)).not.toBeVisible();
  });
});
