import {type Page, expect} from '@playwright/test';

type NotificationLevel = 'Information' | 'Warning' | 'Error';

// The list shows 10 rows per page (carbonio-admin-console-ui
// packages/ui-components/src/components/custom/notification-view.tsx, DEFAULT_PAGE_SIZE).
const PAGE_SIZE = 10;

export function notifications(page: Page) {
  // The dashboard's server table stays in the page, so the list is told apart by its Type column.
  const notificationsTable = page
    .getByRole('table')
    .filter({has: page.getByRole('columnheader', {name: 'Type', exact: true})});
  const notificationRows = notificationsTable.locator('tbody tr');

  const notificationsList = page.locator('"Notifications List"');

  const informationButton = page.locator('[data-testid*="InfoOutlin"]');
  const warningButton = page.locator('[data-testid*="AlertTriangleOutline"]');
  const errorButton = page.locator('[data-testid*="CloseCircleOutline"]');

  // Accessibility gap: the filter tabs have no tab role or aria-selected; the selected tab is shown only by
  // its primary-colored icon and label, and each label carries the number of matching notifications,
  // e.g. "WARNING (3)" (notification-view.tsx, ReusedDefaultTabBar).
  const allIcon = page.locator('ds-icon[icon="KeypadOutline"]');
  const filters = {
    Information: {button: informationButton, icon: page.locator('ds-icon[icon="InfoOutline"]'), label: 'INFORMATION'},
    Warning: {button: warningButton, icon: page.locator('ds-icon[icon="AlertTriangleOutline"]'), label: 'WARNING'},
    Error: {button: errorButton, icon: page.locator('ds-icon[icon="CloseCircleOutline"]'), label: 'ERROR'},
  } as const;

  async function selectFilter(level: NotificationLevel) {
    // Wait for the list to load, so the click switches the filter of a rendered list.
    await expect(notificationsTable).toBeVisible();
    await filters[level].button.click();
  }

  async function expectFilteredBy(level: NotificationLevel) {
    const {icon, label} = filters[level];
    await expect(icon, `The ${label} filter should be selected`).toHaveAttribute('color', 'primary');
    await expect(allIcon, 'The ALL filter should no longer be selected').not.toHaveAttribute('color', 'primary');

    const tabLabel = page.getByText(new RegExp(String.raw`^${label} \(\d+\)$`));
    const count = Number(/\((\d+)\)/.exec((await tabLabel.textContent()) ?? '')?.[1]);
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
