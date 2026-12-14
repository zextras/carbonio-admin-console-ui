import {type Page} from '@playwright/test';

export function queue(page: Page) {
  const title = page.getByRole('heading', {name: 'Queue', exact: true});

  const restartScanButton = page.getByRole('button', {name: 'Restart Scan', exact: true});
  const flushQueuesButton = page.getByRole('button', {name: 'Flush queues', exact: true});

  // The table has no name: it is the one with a "Mail Server" column.
  const table = page.getByRole('table').filter({has: page.getByRole('columnheader', {name: 'Mail Server', exact: true})});

  return {
    title,
    restartScanButton,
    flushQueuesButton,
    table,
  };
}
