import {type Page} from '@playwright/test';

export function operations(page: Page) {
  const operationsTable = page.locator('[class*="_tableContainer_"]');

  const homeTitle = page.locator('"Operations"').first();
  const runningTitle = page.locator('"Running Operations"').first();
  const queuedTitle = page.locator('"Queued Operations"').first();
  const doneTitle = page.locator('"Operations Done"').first();

  const runningTab = page.locator('[class*="listItem"]').locator('"Running"');
  const queuedTab = page.locator('"Queued"').nth(1);
  const doneTab = page.locator('"Done"').nth(1);

  const searchInput = page.locator('[name="Search for a completed operation"]');

  return {
    operationsTable,
    homeTitle,
    runningTitle,
    queuedTitle,
    doneTitle,
    runningTab,
    queuedTab,
    doneTab,
    searchInput,
  };
}
