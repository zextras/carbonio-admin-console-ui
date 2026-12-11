import {type Page} from '@playwright/test';

export function delegatedDomainAdmins(page: Page) {
  const tableContainer = page.locator('table');

  const initDomainButton = page.locator('button:has-text("INIT DOMAIN")');

  const accountRow = (accountName: string) => tableContainer.locator(`ds-text:has-text("${accountName}")`);

  return {
    initDomainButton,
    accountRow,
  };
}
