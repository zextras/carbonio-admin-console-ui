import {type Page} from '@playwright/test';

export function backupServersList(page: Page) {
  const title = page.getByRole('heading', {name: 'Servers List', exact: true});

  const serversListTable = page.getByRole('table', {name: 'Servers List', exact: true});

  return {
    title,
    serversListTable,
  };
}
