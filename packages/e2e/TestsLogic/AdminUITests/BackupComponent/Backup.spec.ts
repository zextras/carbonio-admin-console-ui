import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {advanced} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Backup/Advanced';
import {advancedConfiguration} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Backup/AdvancedConfiguration';
import {backupServersList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Backup/BackupServersList';
import {backupSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Backup/BackupSideMenu';
import {globalServerConfig} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Backup/GlobalServerConfig';
import {specificServerConfiguration} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Backup/SpecificServerConfiguration';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'backup');
    await use(adminPage);
  },
});

test.describe('Admin. Backup tests. @AdminTests @shallow', () => {
  test('ATC08-01-01. Check Servers List title to be visible. Title should be visible', async ({adminPage}) => {
    await expect(backupServersList(adminPage).title, 'Title should be visible').toBeVisible();
  });

  test('ATC08-01-02. Check Servers List tab to be opened. Servers list table should be visible', async ({adminPage}) => {
    await expect(backupServersList(adminPage).serversListTable, 'Servers list table should be visible').toBeVisible();
  });

  test('ATC08-01-03. Select Server. Server details should be visible', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    await backupSideMenu(adminPage).selectServer(backupServerName);
    await expect(specificServerConfiguration(adminPage).title(backupServerName), 'Server details should be visible').toBeVisible();
  });

  test('ATC08-01-04. Check Global Advanced Backup toggles default states', async ({adminPage}) => {
    await backupSideMenu(adminPage).advanced.click();
    await advanced(adminPage).checkDefaultToggleStates();
  });

  test('ATC08-01-05. Check Global Advanced Backup default input values are not empty', async ({adminPage}) => {
    await backupSideMenu(adminPage).advanced.click();
    await advanced(adminPage).checkInputsNotEmpty();
  });

  test('ATC08-01-06. Check Global Advanced Backup dropdowns visibility', async ({adminPage}) => {
    await backupSideMenu(adminPage).advanced.click();
    await advanced(adminPage).checkDefaultDropdownValues();
  });

  test('ATC08-01-07. Check Global Advanced Backup Compression Level dropdown can be opened', async ({adminPage}) => {
    await backupSideMenu(adminPage).advanced.click();
    const screen = advanced(adminPage);
    await screen.compressionLevelDropdown.click();
    await expect(screen.dropdownContainer, 'Dropdown options should be visible').toBeVisible();
  });

  test('ATC08-01-08. Check Server Specific Advanced Backup toggles default states', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    const menu = backupSideMenu(adminPage);
    await menu.selectServer(backupServerName);
    await menu.advancedConfiguration.click();
    await advancedConfiguration(adminPage).checkDefaultToggleStates();
  });

  test('ATC08-01-09. Check Server Specific Advanced Backup default input values are not empty', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    const menu = backupSideMenu(adminPage);
    await menu.selectServer(backupServerName);
    await menu.advancedConfiguration.click();
    await advancedConfiguration(adminPage).checkInputsNotEmpty();
  });

  test('ATC08-01-10. Check Check ldap button is visible in Server Specific Advanced Backup', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    const menu = backupSideMenu(adminPage);
    await menu.selectServer(backupServerName);
    await menu.advancedConfiguration.click();
    await expect(advancedConfiguration(adminPage).checkLdapButton, 'Check ldap button should be visible').toBeVisible();
  });

  test('ATC08-01-11. Check Global Server Config title to be visible', async ({adminPage}) => {
    await backupSideMenu(adminPage).serverConfig.click();
    await expect(globalServerConfig(adminPage).title, 'Server Config title should be visible').toBeVisible();
  });

  test('ATC08-01-12. Check Global Server Config toggles default states', async ({adminPage}) => {
    await backupSideMenu(adminPage).serverConfig.click();
    await globalServerConfig(adminPage).checkDefaultToggleStates();
  });

  test('ATC08-01-13. Check Global Server Config default input values are not empty', async ({adminPage}) => {
    await backupSideMenu(adminPage).serverConfig.click();
    await globalServerConfig(adminPage).checkInputsNotEmpty();
  });

  test('ATC08-01-14. Check Specific Server Configuration toggles default states', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    await backupSideMenu(adminPage).selectServer(backupServerName);
    await specificServerConfiguration(adminPage).checkDefaultToggleStates();
  });

  test('ATC08-01-15. Check Specific Server Configuration default input values are not empty', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    await backupSideMenu(adminPage).selectServer(backupServerName);
    await specificServerConfiguration(adminPage).checkInputsNotEmpty();
  });

  test('ATC08-01-16. Check Specific Server Configuration action buttons visibility', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    await backupSideMenu(adminPage).selectServer(backupServerName);
    await specificServerConfiguration(adminPage).checkButtonsVisible();
  });

  test('ATC08-01-17. Check Server Specific Advanced Backup title is visible', async ({adminPage, server}) => {
    const backupServerName = await baseAdminApi(adminPage, server.domain).getServerName();
    const menu = backupSideMenu(adminPage);
    await menu.selectServer(backupServerName);
    await menu.advancedConfiguration.click();
    await expect(advancedConfiguration(adminPage).title, 'Advanced Configuration title should be visible').toBeVisible();
  });
});
