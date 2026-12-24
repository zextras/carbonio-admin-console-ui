import {type Page, expect} from '@playwright/test';
import {escapeRegExp} from '../../../adminActions';

export type NotificationLevel = 'Information' | 'Warning' | 'Error';

// The list shows 10 rows per page (carbonio-admin-console-ui
// packages/ui-components/src/components/custom/notification-view.tsx, DEFAULT_PAGE_SIZE).
const PAGE_SIZE = 10;

export function notifications(page: Page) {
  const notificationsTable = page.getByRole('table', {name: 'Notifications List', exact: true});
  // The header row holds column headers only, so the rows with cells are the notifications.
  const notificationRows = notificationsTable.getByRole('row').filter({has: page.getByRole('cell')});

  const notificationsList = page.getByRole('heading', {name: 'Notifications List', exact: true});

  // Each filter tab is named by its label and the number of matching notifications, e.g. "WARNING (3)"
  // (carbonio-admin-console-ui packages/ui-components/src/components/custom/notification-view.tsx).
  const filterTab = (label: string, selected?: boolean) =>
    page.getByRole('tab', {name: new RegExp(String.raw`^${escapeRegExp(label)} \(\d+\)$`), selected});
  const labels = {Information: 'INFORMATION', Warning: 'WARNING', Error: 'ERROR'} as const;

  async function selectFilter(level: NotificationLevel) {
    // Wait for the list to load, so the click switches the filter of a rendered list.
    await expect(notificationsTable).toBeVisible();
    await filterTab(labels[level]).click();
  }

  // The list holds `count` notifications of this level: the tab shows the count, and the first page shows
  // that many rows (at most a page), all of this level.
  async function expectFilteredBy(level: NotificationLevel, count: number) {
    const label = labels[level];
    const tab = page.getByRole('tab', {name: `${label} (${count})`, exact: true, selected: true});
    await expect(tab, `The ${label} filter should be selected and count ${count}`).toBeVisible();
    await expect(filterTab('ALL', false), 'The ALL filter should no longer be selected').toBeVisible();

    await expect(notificationRows, `The list should show the ${label} notifications`).toHaveCount(Math.min(count, PAGE_SIZE));
    await expect(
      notificationRows.filter({hasNot: page.getByText(level, {exact: true})}),
      `Every listed notification should have type ${level}`,
    ).toHaveCount(0);
  }

  return {
    notificationsTable,
    notificationsList,
    selectFilter,
    expectFilteredBy,
  };
}
