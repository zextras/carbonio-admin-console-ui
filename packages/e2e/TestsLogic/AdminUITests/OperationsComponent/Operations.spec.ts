import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {operations} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Operations/Operations';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'operations');
    await use(adminPage);
  },
});

test.describe('Admin. Operation tests. @AdminTests @shallow', () => {
  test('ATC14-01-01. Verify Operations main title is visible', async ({adminPage}) => {
    await expect(operations(adminPage).homeTitle, 'Main Operations title should be visible').toBeVisible();
  });

  test('ATC14-01-02. Verify Running Operations tab title and table are visible', async ({adminPage}) => {
    const screen = operations(adminPage);
    await screen.runningTab.click();
    await screen.expectOnlyPanel(screen.runningTitle);
    await expect(screen.panelTable('Running Operations'), 'Running Operations table should be visible').toBeVisible();
  });

  test('ATC14-01-03. Verify Queued Operations tab title and table are visible', async ({adminPage}) => {
    const screen = operations(adminPage);
    await screen.queuedTab.click();
    await screen.expectOnlyPanel(screen.queuedTitle);
    await expect(screen.panelTable('Queued Operations'), 'Queued Operations table should be visible').toBeVisible();
  });

  test('ATC14-01-04. Verify Done Operations tab title and table are visible', async ({adminPage}) => {
    const screen = operations(adminPage);
    await screen.doneTab.click();
    await screen.expectOnlyPanel(screen.doneTitle);
    await expect(screen.panelTable('Operations Done'), 'Done Operations table should be visible').toBeVisible();
  });

  test('ATC14-01-05. Verify search input is enabled on Done Operations tab', async ({adminPage}) => {
    const screen = operations(adminPage);
    await screen.doneTab.click();
    await expect(screen.searchInput, 'Search input for completed operations should be enabled').toBeEnabled();
  });
});
