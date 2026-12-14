import type {Page} from '@playwright/test';

export function settingsStorage(page: Page) {
  // No accessible name in shell: the storage panel has no region role or name.
  const mainContainer = page.locator('[data-testid="accounts-storage-container"]');

  const usage = (limit: string) => mainContainer.getByText(new RegExp(`of ${limit}.*used`));

  return {
    usage,
  };
}
