import type {Page} from '@playwright/test';
import {escapeRegExp} from '../../../../Admin/adminActions';

export function settingsStorage(page: Page) {
  // No accessible name in shell: the storage panel has no region role or name.
  const mainContainer = page.locator('[data-testid="accounts-storage-container"]');

  // The used space against the limit, e.g. "58 B of 1 GB used (0%)".
  const usage = (limit: string) =>
    mainContainer.getByText(new RegExp(String.raw`^\d+(\.\d+)? [KMGT]?B of ${escapeRegExp(limit)} used \(\d+%\)$`));

  return {
    usage,
  };
}
