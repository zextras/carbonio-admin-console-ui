import {type Page} from '@playwright/test';

export function backupServersList(page: Page) {
  const title = page.getByRole('heading', {name: 'Servers List', exact: true});

  // The table has no name, and the Dashboard's notifications table can still be on the page
  // while Backup opens, so it is picked by a column only it has.
  const serversListTable = page.getByRole('table').filter({has: page.getByRole('columnheader', {name: 'Backup at Startup', exact: true})});

  return {
    title,
    serversListTable,
  };
}
