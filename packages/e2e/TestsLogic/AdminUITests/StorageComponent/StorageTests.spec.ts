import {test, BaseTest} from '../../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';

test.describe('Admin. Storage tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    BaseTest.setAdminSuite.storage();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Storage);
    await adminPageManager.storageSideMenu.List.GlobalServers.ServersList.click();
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC03-02-01. Open Storage Tab. All lists should be visible. @smoke @AdminTests', async ({adminPageManager}) => {
    BaseTest.setSuite.smoke();
    await expect(adminPageManager.storageSideMenu.List.GlobalServers.Header, 'Global Servers list header should be visible').toBeVisible();
    await expect(adminPageManager.storageSideMenu.Textboxes.SelectAServer, 'Server textbox should be visible').toBeVisible();
    await expect(adminPageManager.storageSideMenu.List.ServerDetails.Header, 'Server Details list header should be visible').toBeVisible();
  });

  test('ATC03-02-02. Click on Show Servers Button. Server list dropdown should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.Buttons.ShowServers.click();
    await expect(adminPageManager.storageSideMenu.Containers.DropdownContainer, 'Server list dropdown should be visible').toBeVisible();
  });

  test('ATC03-02-03. Verify "Search for a Server" input should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.GlobalServers.ServersList.click();
    await expect(adminPageManager.serversList.Elements.SearchField, '"Search for a Server" input should be visible').toBeVisible();
  });

  test('ATC03-02-04. Verify Servers list table should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.GlobalServers.ServersList.click();
    await expect(adminPageManager.serversList.Containers.TableContainer, 'Servers List table should be visible').toBeVisible();
  });
  //does not work locally
  test('ATC03-02-05. Verify S3 connectors list table should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.GlobalServers.S3Connectors.click();
    await expect(adminPageManager.s3Connectors.Containers.TableContainer, 'S3 connetors List table should be visible').toBeVisible();
  });
  //does not work locally
  test('ATC03-02-06. Verify "Filter S3 connectors List" input should be visible', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.GlobalServers.S3Connectors.click();
    await expect(adminPageManager.s3Connectors.Elements.Input, '"Filter S3 connetors List" input should be visible').toBeVisible();
  });

  test('ATC03-02-07. Verify storage s3 connector create modal should be visible after clicking Create button', async ({adminPageManager}) => {
    await adminPageManager.storageSideMenu.List.GlobalServers.S3Connectors.click();
    await adminPageManager.s3Connectors.Buttons.Create.click();
    await expect(adminPageManager.connectNewS3Modal.Containers.MainContainer, 'Storage S3 connetors create modal should be visible').toBeVisible();
  });
});