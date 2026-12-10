import {test} from '../../BaseTest';
import {expect} from '@playwright/test';
import {runCleanupDomains} from '../../cleanupHelpers';

test.describe('Admin. Operation tests. @AdminTests', async () => {
  test.beforeEach(async ({adminPageManager}) => {
    runCleanupDomains();
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Operations);
  });

  test.afterEach(async ({adminPage}) => {
    runCleanupDomains();
    await adminPage.close();
  });

  
 test('ATC14-01-01. Verify Operations main title is visible', async ({ adminPageManager }) => {
    await expect(adminPageManager.operations.Elements.HomeTitle, 'Main Operations title should be visible').toBeVisible();
  });

  test('ATC14-01-02. Verify Running Operations tab title and table are visible', async ({ adminPageManager }) => {
    await adminPageManager.operations.Tabs.Running.click();
    await expect(adminPageManager.operations.Elements.RunningTitle, 'Running Operations title should be visible').toBeVisible();
    await expect(adminPageManager.operations.Containers.OperationsTable, 'Running Operations table should be visible').toBeVisible();   
  });

  test('ATC14-01-03. Verify Queued Operations tab title and table are visible', async ({ adminPageManager }) => {
    await adminPageManager.operations.Tabs.Queued.click();
    await expect(adminPageManager.operations.Elements.QueuedTitle, 'Queued Operations title should be visible').toBeVisible();
    await expect(adminPageManager.operations.Containers.OperationsTable, 'Queued Operations table should be visible').toBeVisible();   
  });

  test('ATC14-01-04. Verify Done Operations tab title and table are visible', async ({ adminPageManager }) => {
    await adminPageManager.operations.Tabs.Done.click();
    await expect(adminPageManager.operations.Elements.DoneTitle, 'Done Operations title should be visible').toBeVisible();
    await expect(adminPageManager.operations.Containers.OperationsTable, 'Done Operations table should be visible').toBeVisible();   
  });

  test('ATC14-01-05. Verify search input is enabled on Done Operations tab', async ({ adminPageManager }) => {
    await adminPageManager.operations.Tabs.Done.click();
    await expect(adminPageManager.operations.Inputs.SearchInput, 'Search input for completed operations should be enabled').toBeEnabled();   
  });
});
