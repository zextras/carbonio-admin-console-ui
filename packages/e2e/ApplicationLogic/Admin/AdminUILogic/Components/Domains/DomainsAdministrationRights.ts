import {type Page} from '@playwright/test';

export function domainsAdministrationRights(page: Page) {
  const administrationTable = page.getByRole('table', {name: 'Administration Rights', exact: true});

  const accountRow = (account: string) => administrationTable.getByRole('row').filter({hasText: account});

  return {
    administrationTable,
    accountRow,
  };
}
