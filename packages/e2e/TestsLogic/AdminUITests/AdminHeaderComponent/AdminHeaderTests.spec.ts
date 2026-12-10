import {test, BaseTest} from '../../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';

test.describe('Admin. Header tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.goto(BaseTest.baseAdminUrl);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  test('ATC11-01-01. Verify Create button is visible in Admin Header. @smoke @AdminTests', async ({adminPageManager}) => {
    BaseTest.setSuite.smoke();
    await expect(adminPageManager.adminHeaderMenu.Buttons.Create, 'Create button should be visible').toBeVisible();
  });

  test('ATC11-01-02. Verify Account Menu button is visible in Admin Header. @smoke @AdminTests', async ({adminPageManager}) => {
    BaseTest.setSuite.smoke();
    await expect(adminPageManager.adminHeaderMenu.Buttons.AccountMenu, 'Account Menu button should be visible').toBeVisible();
  });

  test('ATC11-01-03. Verify Create dropdown menu is visible when clicking on Create button. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.adminHeaderMenu.Buttons.Create.click();
    await expect(adminPageManager.adminHeaderMenu.Containers.CreateMenu, 'Create dropdown menu should be visible').toBeVisible();
  });

  test('ATC11-01-04. Verify Create New Domain and Create New COS options are visible in Create dropdown menu. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.adminHeaderMenu.Buttons.Create.click();
    await expect(adminPageManager.adminHeaderMenu.CreateMenu.NewDomain, 'Create New Domain option should be visible').toBeVisible();
    await expect(adminPageManager.adminHeaderMenu.CreateMenu.NewCOS, 'Create New COS option should be visible').toBeVisible();
  });

  test('ATC11-01-05. Verify Account Menu dropdown opens when clicked. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.adminHeaderMenu.Buttons.AccountMenu.click();
    await expect(adminPageManager.adminHeaderMenu.Containers.AccountMenu, 'Account Menu dropdown should be visible').toBeVisible();
  });

  test('ATC11-01-06. Verify Account Menu dropdown contains Logout options. @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.adminHeaderMenu.Buttons.AccountMenu.click();
    await expect(adminPageManager.adminHeaderMenu.AccountMenu.Logout, 'Logout option should be visible').toBeVisible();
  });
});
