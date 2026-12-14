import {expect} from '@playwright/test';
import {openAdminTab} from '../../ApplicationLogic/Admin/adminActions';
import {notifications} from '../../ApplicationLogic/Admin/AdminUILogic/Components/Notifications/Notifications';
import {test as base} from '../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'notifications');
    await use(adminPage);
  },
});

test.describe('Admin. Notifications tests. @AdminTests', () => {
  test('ATC09-01-01. Check Notifications tab to be opened @AdminTests @shallow', async ({adminPage}) => {
    const screen = notifications(adminPage);
    await expect(screen.notificationsList, 'Title Notifications list should be visible').toBeVisible();
    await expect(screen.notificationsTable, 'All notifications list should be visible').toBeVisible();
  });

  test('ATC09-01-02. Check Information notifications list to be opened @AdminTests', async ({adminPage}) => {
    const screen = notifications(adminPage);
    await screen.selectFilter('Information');
    await screen.expectFilteredBy('Information');
  });

  test('ATC09-01-03. Check Warning notifications list to be opened @AdminTests', async ({adminPage}) => {
    const screen = notifications(adminPage);
    await screen.selectFilter('Warning');
    await screen.expectFilteredBy('Warning');
  });

  test('ATC09-01-04. Check Error notifications list to be opened @AdminTests', async ({adminPage}) => {
    const screen = notifications(adminPage);
    await screen.selectFilter('Error');
    await screen.expectFilteredBy('Error');
  });
});
