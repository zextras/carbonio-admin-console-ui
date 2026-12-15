import {type Page} from '@playwright/test';

export function queue(page: Page) {
  const title = page.getByRole('heading', {name: 'Queue', exact: true});

  const restartScanButton = page.getByRole('button', {name: 'Restart Scan', exact: true});
  const flushQueuesButton = page.getByRole('button', {name: 'Flush queues', exact: true});

  const table = page.getByRole('table', {name: 'Queue', exact: true});

  return {
    title,
    restartScanButton,
    flushQueuesButton,
    table,
  };
}
