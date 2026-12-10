import {test} from '../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../cleanupHelpers';

test.describe('Admin. Notifications tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Notifications);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC09-01-01. Check Notifications tab to be opened @AdminTests', async ({adminPageManager}) => {
    await expect(adminPageManager.notifications.Elements.NotifictionsList, 'Title Notifications list should be visible').toBeVisible();
    await expect(adminPageManager.notifications.Containers.NotificationsTable, 'All notifications list should be visible').toBeVisible();
  });

  test('ATC09-01-02. Check Information notifications list to be opened @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.notifications.Buttons.Information.click();
    await expect(adminPageManager.notifications.Containers.NotificationsTable, 'Information notifications list should be visible').toBeVisible();
  });

  test('ATC09-01-03. Check Warning notifications list to be opened @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.notifications.Buttons.Warning.click();
    await expect(adminPageManager.notifications.Containers.NotificationsTable, 'Warning notifications list should be visible').toBeVisible();
  });

  test('ATC09-01-04. Check Error notifications list to be opened @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.notifications.Buttons.Error.click();
    await expect(adminPageManager.notifications.Containers.NotificationsTable, 'Error notifications list should be visible').toBeVisible();
  });
});
