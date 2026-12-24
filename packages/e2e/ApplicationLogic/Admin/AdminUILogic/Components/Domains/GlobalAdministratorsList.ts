import {type Page} from '@playwright/test';

// Global > Administrators: the DataTable of admin and delegated admin accounts
// (apps/admin-ui-domains/src/views/global/global-administrators/global-administrators.tsx).
export function globalAdministratorsList(page: Page) {
  const table = page.getByRole('table', {name: 'Administrators', exact: true});
  const totalCount = page.getByText(/^\d+ administrators?$/);
  const searchInput = page.getByRole('searchbox', {name: `I'm looking for this account…`, exact: true});

  const rowsMatching = (text: string) => table.getByRole('row').filter({hasText: text});
  const accountRow = (account: string) => rowsMatching(account);
  const typeCell = (account: string, type: string) =>
    accountRow(account).getByRole('cell', {name: type, exact: true});
  const editAccountButton = (account: string) =>
    accountRow(account).getByRole('button', {name: `Edit account for ${account}`, exact: true});

  const filtersPanel = page.getByRole('dialog', {name: 'Filters', exact: true});

  async function filterByType(type: 'Admin' | 'DelegatedAdmin') {
    await page.getByRole('button', {name: 'Filters', exact: true}).click();
    await filtersPanel.getByRole('checkbox', {name: type, exact: true}).check();
    await filtersPanel.getByRole('button', {name: 'APPLY', exact: true}).click();
  }

  return {
    table,
    totalCount,
    searchInput,
    rowsMatching,
    accountRow,
    typeCell,
    editAccountButton,
    filterByType,
  };
}
