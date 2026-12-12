import {type Locator, type Page, expect} from '@playwright/test';

export function operations(page: Page) {
  const operationsTable = page.locator('[class*="_tableContainer_"]');

  const homeTitle = page.locator('"Operations"').first();
  const panelTitle = (name: string) => page.getByRole('heading', {name, exact: true, level: 2});
  const runningTitle = panelTitle('Running Operations');
  const queuedTitle = panelTitle('Queued Operations');
  const doneTitle = panelTitle('Operations Done');

  const runningTab = page.locator('[class*="listItem"]').locator('"Running"');
  const queuedTab = page.locator('"Queued"').nth(1);
  const doneTab = page.locator('"Done"').nth(1);

  const searchInput = page.locator('[name="Search for a completed operation"]');

  // The tabs share one table container, so a tab is proven open by its own panel title replacing the others'.
  async function expectOnlyPanel(title: Locator) {
    await expect(title, 'The selected tab panel should be shown').toBeVisible();
    for (const other of [runningTitle, queuedTitle, doneTitle].filter((candidate) => candidate !== title)) {
      await expect(other, 'Only the selected tab panel should be shown').toHaveCount(0);
    }
  }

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
    expectOnlyPanel,
  };
}
