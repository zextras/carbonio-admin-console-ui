import {expect, type Route} from '@playwright/test';
import {openAdminTab} from '../../ApplicationLogic/Admin/adminActions';
import {
  type NotificationLevel,
  notifications,
} from '../../ApplicationLogic/Admin/AdminUILogic/Components/Notifications/Notifications';
import {test as base} from '../fixtures';

// How many notifications of each level the filter tests show: more Warnings than fit on a page (10).
const KNOWN_COUNTS: Record<NotificationLevel, number> = {Information: 3, Warning: 12, Error: 1};

// The notifications the server has depend on what happened on it, and a level can have none, so the
// filter tests answer the console's getAllNotifications request (packages/ui-shared/src/services/
// notification-service.ts) with these instead. They are acknowledged, so the console marks none as read.
function knownNotifications() {
  return Object.entries(KNOWN_COUNTS).flatMap(([level, count]) =>
    Array.from({length: count}, (_, index) => ({
      ack: true,
      date: Date.UTC(2026, 0, 1, 12, index),
      group: 'e2e',
      id: `e2e-${level}-${index}`,
      level,
      operationId: '',
      server: 'e2e-server',
      subject: `${level} notification ${index + 1}`,
      text: `${level} notification ${index + 1} of the e2e test`,
    })),
  );
}

async function answerWithKnownNotifications(route: Route) {
  const action = route.request().postDataJSON()?.Body?.zextras?.action;
  if (action !== 'getAllNotifications') {
    await route.fallback();
    return;
  }
  const content = {ok: true, response: {notifications: knownNotifications()}};
  await route.fulfill({json: {Body: {response: {content: JSON.stringify(content)}}}});
}

const test = base.extend<{knownNotifications: boolean}>({
  // Set by the tests that need known notifications; the others see the server's.
  knownNotifications: [false, {option: true}],
  adminPage: async ({adminPage, knownNotifications}, use) => {
    if (knownNotifications) {
      await adminPage.route('**/service/admin/soap/zextras', answerWithKnownNotifications);
    }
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

  test.describe('Filters', () => {
    test.use({knownNotifications: true});

    test('ATC09-01-02. Check Information notifications list to be opened @AdminTests', async ({adminPage}) => {
      const screen = notifications(adminPage);
      await screen.selectFilter('Information');
      await screen.expectFilteredBy('Information', KNOWN_COUNTS.Information);
    });

    test('ATC09-01-03. Check Warning notifications list to be opened @AdminTests', async ({adminPage}) => {
      const screen = notifications(adminPage);
      await screen.selectFilter('Warning');
      await screen.expectFilteredBy('Warning', KNOWN_COUNTS.Warning);
    });

    test('ATC09-01-04. Check Error notifications list to be opened @AdminTests', async ({adminPage}) => {
      const screen = notifications(adminPage);
      await screen.selectFilter('Error');
      await screen.expectFilteredBy('Error', KNOWN_COUNTS.Error);
    });
  });
});
