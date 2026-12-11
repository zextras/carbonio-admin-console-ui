import {type Page, expect} from '@playwright/test';

export function domainsGlobalAddressList(page: Page) {
  const title = page.locator('"Global Address List"').nth(1);

  const dropdownContainer = page.getByRole('listbox');
  const changeToMenu = page.getByRole('menu', {name: 'CHANGE TO', exact: true});

  const createButton = page.locator('button >> text="Create"').nth(1);
  const reSyncButton = page.locator('button >> text="RE-SYNC"');
  const deleteButton = page.locator('button >> text="DELETE"');

  const changeToDropdown = page.getByRole('button', {name: 'CHANGE TO', exact: true});
  const intervalDropdown = page.getByRole('button', {name: 'Interval', exact: true});

  const limitSearchResultsInput = page.getByRole('textbox', {name: 'Limit search results from Address Book List to', exact: true});
  const pageSizeInput = page.getByRole('textbox', {name: 'Page Size', exact: true});
  const galUpdateFrequencyInput = page.getByRole('spinbutton', {name: 'GAL Update Frequency (value)', exact: true});

  const galSyncAccountsTable = page.locator('[class*="_tableContainer"]').first();

  async function checkDefaultInputValues() {
    await expect(limitSearchResultsInput).not.toBeEmpty();
    await expect(pageSizeInput).not.toBeEmpty();
    await expect(galUpdateFrequencyInput).not.toBeEmpty();
  }

  return {
    title,
    dropdownContainer,
    changeToMenu,
    createButton,
    reSyncButton,
    deleteButton,
    changeToDropdown,
    intervalDropdown,
    galSyncAccountsTable,
    checkDefaultInputValues,
  };
}
