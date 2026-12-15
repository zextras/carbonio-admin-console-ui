import {type Locator, type Page, expect} from '@playwright/test';

export function operations(page: Page) {

  // The page has no "Operations" heading: its side section, a group named "Operations", shows it is open.
  const homeTitle = page.getByRole('group', {name: 'Operations', exact: true});
  const panelTitle = (name: string) => page.getByRole('heading', {name, exact: true, level: 2});
  const runningTitle = panelTitle('Running Operations');
  const queuedTitle = panelTitle('Queued Operations');
  const doneTitle = panelTitle('Operations Done');
  // Each panel's table is named by the panel title.
  const panelTable = (name: string) => page.getByRole('table', {name, exact: true});

  const tab = (name: string) => homeTitle.getByRole('button', {name, exact: true});
  const runningTab = tab('Running');
  const queuedTab = tab('Queued');
  const doneTab = tab('Done');

  const searchInput = page.getByRole('textbox', {name: 'Search for a completed operation', exact: true});

  // The tabs share one table container, so a tab is proven open by its own panel title replacing the others'.
  async function expectOnlyPanel(title: Locator) {
    await expect(title, 'The selected tab panel should be shown').toBeVisible();
    for (const other of [runningTitle, queuedTitle, doneTitle].filter((candidate) => candidate !== title)) {
      await expect(other, 'Only the selected tab panel should be shown').toHaveCount(0);
    }
  }

  return {
    panelTable,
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
