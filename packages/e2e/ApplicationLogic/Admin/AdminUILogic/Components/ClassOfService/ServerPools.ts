import {type Page} from '@playwright/test';

export function serverPools(page: Page) {
  // Accessibility gap: the page and section titles are <strong> text, not headings, and "Server Pools" also appears
  // in the breadcrumb and the side menus, so the title is looked up in the detail area only
  // (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/cos-server-pools/cos-server-pools.tsx:213,238).
  const title = page.locator('[class*="_detailContent_"]').getByText('Server Pools', {exact: true});
  const generalOptionsTitle = page.getByText('General Options', {exact: true});

  const enableButton = page.getByRole('button', {name: 'enable', exact: true});
  const disableButton = page.getByRole('button', {name: 'disable', exact: true});

  const searchServerInput = page.getByRole('textbox', {name: 'Search for a specific server', exact: true});

  const limitServerPoolSwitch = page.getByRole('switch', {name: 'Limit server pool available for creating new users in this COS', exact: true});

  // The table has no accessible name; it is identified by its "Name Server" column, because the
  // COS General Information tables (domains, accounts) can still be on screen right after navigating.
  const serverPoolsTable = page.getByRole('table').filter({has: page.getByRole('columnheader', {name: 'Name Server', exact: true})});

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
