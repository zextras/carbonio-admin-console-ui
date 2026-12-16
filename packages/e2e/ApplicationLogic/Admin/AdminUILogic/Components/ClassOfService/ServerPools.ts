import {type Page} from '@playwright/test';

export function serverPools(page: Page) {
  const title = page.getByRole('heading', {name: 'Server Pools', exact: true, level: 2});
  const generalOptionsTitle = page.getByText('General Options', {exact: true});

  const enableButton = page.getByRole('button', {name: 'enable', exact: true});
  const disableButton = page.getByRole('button', {name: 'disable', exact: true});

  const searchServerInput = page.getByRole('textbox', {name: 'Search for a specific server', exact: true});

  const limitServerPoolSwitch = page.getByRole('switch', {name: 'Limit server pool available for creating new users in this COS', exact: true});

  const serverPoolsTable = page.getByRole('table', {name: 'Server Pools', exact: true});

  return {
    title,
    generalOptionsTitle,
    enableButton,
    disableButton,
    searchServerInput,
    limitServerPoolSwitch,
    serverPoolsTable,
  };
}
