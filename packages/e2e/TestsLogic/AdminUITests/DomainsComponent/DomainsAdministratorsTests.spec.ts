import {test, BaseTest} from '../../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';

test.describe('Admin. Domains tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    BaseTest.setAdminSuite.domains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
    await adminPageManager.domainsSideMenu.List.Global.Administrators.click();
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC02-05-01. Open Domains Tab. All lists should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.domainsAdministrationRights.Containers.AdministrationTable, 'Administration rights table should be visible').toBeVisible();
  });

  test('ATC02-05-02. Open administrator details. Administrator modal should be visible', async ({adminPageManager}) => {
    await adminPageManager.domainsAdministrationRights.Elements.Account.first().click();
    await expect(adminPageManager.domainsAdministratorsModal.Containers.MainContainer, 'Administrator details modal should be visible').toBeVisible();
  });

  test('ATC02-05-03. Verify administrator modal navigation tabs. All tabs should be visible', async ({adminPageManager}) => {
    await adminPageManager.domainsAdministrationRights.Elements.Account.first().click();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.General, 'General tab should be visible').toBeVisible();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.Profile, 'Profile tab should be visible').toBeVisible();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.Configuration, 'Configuration tab should be visible').toBeVisible();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.UserPreferences, 'User Preferences tab should be visible').toBeVisible();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.Security, 'Security tab should be visible').toBeVisible();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.Administration, 'Administration tab should be visible').toBeVisible();
    await expect(adminPageManager.domainsAdministratorsModal.Tabs.Delegates, 'Delegates tab should be visible').toBeVisible();
  });

  test('ATC02-05-04. Close administrator modal. Administrator modal should not be visible', async ({adminPageManager}) => {
    await adminPageManager.domainsAdministrationRights.Elements.Account.first().click();
    await expect(adminPageManager.domainsAdministratorsModal.Containers.MainContainer, 'Administrator details modal should be visible').toBeVisible();
    await adminPageManager.domainsAdministratorsModal.Buttons.Close.click();
    await expect(adminPageManager.domainsAdministratorsModal.Containers.MainContainer, 'Administrator details modal should not be visible').not.toBeVisible();
  });
});
