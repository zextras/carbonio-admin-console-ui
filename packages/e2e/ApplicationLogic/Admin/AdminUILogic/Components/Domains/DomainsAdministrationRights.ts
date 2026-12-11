import {type Page} from '@playwright/test';

export function domainsAdministrationRights(page: Page) {
  const administrationTable = page.locator('table');

  const account = administrationTable.locator('tbody tr');

  return {
    administrationTable,
    account,
  };
}
