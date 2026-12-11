import {type Page} from '@playwright/test';

export function queue(page: Page) {
  const title = page.locator('"Queue"').first();

  const restartScanButton = page.locator('"Restart Scan"');
  const flushQueuesButton = page.locator('"Flush queues"');

  const table = page.locator('[class*="_tableContainer"]');

  return {
    title,
    restartScanButton,
    flushQueuesButton,
    table,
  };
}
