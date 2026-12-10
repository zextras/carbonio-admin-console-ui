import {test} from '../../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';
import {BackupServerInheritedValuesIgnored} from '../knownIssues';

test.describe('Admin. Backup tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Backup);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC08-01-01. Check Servers List title to be visible. Title should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.backupServersList.Elements.Title, 'Title should be visible').toBeVisible();
  });

  test('ATC08-01-02. Check Servers List tab to be opened. Servers list table should be visible', async ({adminPageManager}) => {
    await expect(adminPageManager.backupServersList.Containers.ServersListTable, 'Servers list table should be visible').toBeVisible();
  });

  test('ATC08-01-03. Select Server. Server details should be visible', async ({adminPageManager, adminApiManager}) => {
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await expect(adminPageManager.specificServerConfiguration.Elements.Title(backupServerName), 'Server details should be visible').toBeVisible();
  });

  test('ATC08-01-04. Check Global Advanced Backup toggles default states', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advanced.checkDefaultToggleStates();
  });

  test('ATC08-01-05. Check Global Advanced Backup default input values are not empty', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advanced.checkInputsNotEmpty();
  });

  test('ATC08-01-06. Check Global Advanced Backup dropdowns visibility', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advanced.checkDropdownsVisible();
  });

  test('ATC08-01-07. Check Global Advanced Backup Compression Level dropdown can be opened', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.Advanced.click();
    await adminPageManager.advanced.Dropdowns.CompressionLevel.click();
    await expect(adminPageManager.advanced.Containers.DropdownContainer, 'Dropdown options should be visible').toBeVisible();
  });

  test('ATC08-01-08. Check Server Specific Advanced Backup toggles default states', async ({adminPageManager, adminApiManager}) => {
    test.fail(true, BackupServerInheritedValuesIgnored);
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.backupSideMenu.SideMenu.AdvancedConfiguration.click();
    await adminPageManager.advancedConfiguration.checkDefaultToggleStates();
  });

  test('ATC08-01-09. Check Server Specific Advanced Backup default input values are not empty', async ({adminPageManager, adminApiManager}) => {
    test.fail(true, BackupServerInheritedValuesIgnored);
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.backupSideMenu.SideMenu.AdvancedConfiguration.click();
    await adminPageManager.advancedConfiguration.checkInputsNotEmpty();
  });

  test('ATC08-01-10. Check Check ldap button is visible in Server Specific Advanced Backup', async ({adminPageManager, adminApiManager}) => {
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.backupSideMenu.SideMenu.AdvancedConfiguration.click();
    await expect(adminPageManager.advancedConfiguration.Buttons.CheckLdap, 'Check ldap button should be visible').toBeVisible();
  });

  test('ATC08-01-11. Check Global Server Config title to be visible', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.ServerConfig.click();
    await expect(adminPageManager.globalServerConfig.Elements.Title, 'Server Config title should be visible').toBeVisible();
  });

  test('ATC08-01-12. Check Global Server Config toggles default states', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.ServerConfig.click();
    await adminPageManager.globalServerConfig.checkDefaultToggleStates();
  });

  test('ATC08-01-13. Check Global Server Config default input values are not empty', async ({adminPageManager}) => {
    await adminPageManager.backupSideMenu.SideMenu.ServerConfig.click();
    await adminPageManager.globalServerConfig.checkInputsNotEmpty();
  });

  test('ATC08-01-14. Check Specific Server Configuration toggles default states', async ({adminPageManager, adminApiManager}) => {
    test.fail(true, BackupServerInheritedValuesIgnored);
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.specificServerConfiguration.checkDefaultToggleStates();
  });

  test('ATC08-01-15. Check Specific Server Configuration default input values are not empty', async ({adminPageManager, adminApiManager}) => {
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.specificServerConfiguration.checkInputsNotEmpty();
  });

  test('ATC08-01-16. Check Specific Server Configuration action buttons visibility', async ({adminPageManager, adminApiManager}) => {
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.specificServerConfiguration.checkButtonsVisible();
  });

  test('ATC08-01-17. Check Server Specific Advanced Backup title is visible', async ({adminPageManager, adminApiManager}) => {
    const backupServerName = await adminApiManager.baseAdminAPI.GetServerName();
    await adminPageManager.backupSideMenu.SelectServer(backupServerName);
    await adminPageManager.backupSideMenu.SideMenu.AdvancedConfiguration.click();
    await expect(adminPageManager.advancedConfiguration.Elements.Title, 'Advanced Configuration title should be visible').toBeVisible();
  });
});
