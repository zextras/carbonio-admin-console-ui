import {type Page} from '@playwright/test';

export function serversList(page: Page) {
  // The storage servers list is a data table (apps/admin-ui-storage/src/views/servers-list/server-list-panel.tsx).
  const tableContainer = page.getByRole('table', {name: 'Servers List', exact: true});

  const searchField = page.getByRole('searchbox', {name: 'Search a server', exact: true});

  return {
    tableContainer,
    searchField,
  };
}
