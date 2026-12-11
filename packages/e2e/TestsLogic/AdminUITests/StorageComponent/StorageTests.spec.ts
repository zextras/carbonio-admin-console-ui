import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {connectNewS3Modal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/ConnectNewS3Modal';
import {s3Connectors} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/S3Connectors';
import {serversList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/ServersList';
import {storageSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Storage/StorageSideMenu';
import {adminSuite, smokeSuite} from '../../allure';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'storage');
    await storageSideMenu(adminPage).serversListItem.click();
    await use(adminPage);
  },
});

test.describe('Admin. Storage tests. @AdminTests', () => {
  test.beforeEach(() => {
    adminSuite('storage');
  });

  test('ATC03-02-01. Open Storage Tab. All lists should be visible. @smoke @AdminTests', async ({adminPage}) => {
    smokeSuite();
    const menu = storageSideMenu(adminPage);
    await expect(menu.globalServersHeader, 'Global Servers list header should be visible').toBeVisible();
    await expect(menu.selectAServerInput, 'Server textbox should be visible').toBeVisible();
    await expect(menu.serverDetailsHeader, 'Server Details list header should be visible').toBeVisible();
  });

  test('ATC03-02-02. Click on Show Servers Button. Server list dropdown should be visible @AdminTests', async ({adminPage}) => {
    const menu = storageSideMenu(adminPage);
    await menu.showServersButton.click();
    await expect(menu.dropdownContainer, 'Server list dropdown should be visible').toBeVisible();
  });

  test('ATC03-02-03. Verify "Search for a Server" input should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).serversListItem.click();
    await expect(serversList(adminPage).searchField, '"Search a server" input should be visible').toBeVisible();
  });

  test('ATC03-02-04. Verify Servers list table should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).serversListItem.click();
    await expect(serversList(adminPage).tableContainer, 'Servers List table should be visible').toBeVisible();
  });

  // does not work locally
  test('ATC03-02-05. Verify S3 connectors list table should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).s3ConnectorsItem.click();
    await expect(s3Connectors(adminPage).tableContainer, 'S3 connetors List table should be visible').toBeVisible();
  });

  // does not work locally
  test('ATC03-02-06. Verify "Filter S3 connectors List" input should be visible', async ({adminPage}) => {
    await storageSideMenu(adminPage).s3ConnectorsItem.click();
    await expect(s3Connectors(adminPage).input, '"Filter S3 connetors List" input should be visible').toBeVisible();
  });

  test('ATC03-02-07. Verify storage s3 connector create modal should be visible after clicking Create button', async ({adminPage}) => {
    await storageSideMenu(adminPage).s3ConnectorsItem.click();
    await s3Connectors(adminPage).createButton.click();
    await expect(connectNewS3Modal(adminPage).mainContainer, 'Storage S3 connetors create modal should be visible').toBeVisible();
  });
});
