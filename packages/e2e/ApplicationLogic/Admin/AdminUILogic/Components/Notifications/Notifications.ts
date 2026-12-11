import {type Page} from '@playwright/test';

export function notifications(page: Page) {
  const notificationsTable = page.locator('table');

  const notificationsList = page.locator('"Notifications List"');

  const informationButton = page.locator('[data-testid*="InfoOutlin"]');
  const warningButton = page.locator('[data-testid*="AlertTriangleOutline"]');
  const errorButton = page.locator('[data-testid*="CloseCircleOutline"]');

  return {
    notificationsTable,
    notificationsList,
    informationButton,
    warningButton,
    errorButton,
  };
}
