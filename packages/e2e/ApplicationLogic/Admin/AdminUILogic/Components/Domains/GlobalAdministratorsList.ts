import { type Page } from '@playwright/test';

// Global > Administrators: the DataTable of admin and delegated admin accounts
// (apps/admin-ui-domains/src/views/global/global-administrators/global-administrators.tsx).
export function globalAdministratorsList(page: Page) {
  const table = page.getByRole('table', { name: 'Administrators', exact: true });
  const totalCount = page.getByText(/^[1-9]\d* administrators?$/);
  const searchInput = page.getByRole('searchbox', {
    name: `I'm looking for this account…`,
    exact: true,
  });

  const rowsMatching = (text: string) => table.getByRole('row').filter({ hasText: text });
  const accountRow = (account: string) => rowsMatching(account);

  return {
    table,
    totalCount,
    searchInput,
    rowsMatching,
    accountRow,
  };
}
