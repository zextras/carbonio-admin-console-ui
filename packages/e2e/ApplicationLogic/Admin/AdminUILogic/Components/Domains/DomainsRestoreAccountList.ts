import {type Page} from '@playwright/test';
import {mainLocators} from '../../../adminActions';

export function domainsRestoreAccountList(page: Page) {
  const dropdownContainer = page.locator(mainLocators.dropdownLocator);
  const tableContainer = page.locator('[class*="Table__TableContainer"]');

  const nextButton = page.locator('"NEXT"');
  const showDomainsButton = page.locator('[data-testid*="ArrowIosDownward"]');
  const restoreAccountButton = page.locator('button:has-text("Restore Account")');

  const filterAccountList = page.locator('[name="Filter Account List"]');
  const accountRow = (username: string) => tableContainer.locator(`div:has-text("${username}")`).first();
  const configEmailAddress = page.locator('[name="Email address"]');

  async function selectDeletedAccount(name: string) {
    await filterAccountList.click();
    await filterAccountList.fill(name);
    await accountRow(name).click();
  }

  async function selectEmailAddressAndDomain(emailAddress: string, domain: string) {
    await configEmailAddress.click();
    await configEmailAddress.fill(emailAddress);
    await showDomainsButton.click();
    await dropdownContainer.locator(`"${domain}"`).click();
  }

  return {
    nextButton,
    restoreAccountButton,
    selectDeletedAccount,
    selectEmailAddressAndDomain,
  };
}
