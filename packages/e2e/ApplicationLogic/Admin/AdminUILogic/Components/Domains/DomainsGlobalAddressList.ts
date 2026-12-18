import {type Page, expect} from '@playwright/test';

export function domainsGlobalAddressList(page: Page) {
  const title = page.getByRole('heading', {name: 'Global Address List', exact: true});

  const dropdownContainer = page.getByRole('listbox');
  const changeToMenu = page.getByRole('menu', {name: 'CHANGE TO', exact: true});

  const createButton = page.getByRole('main').getByRole('button', {name: 'Create', exact: true});
  const reSyncButton = page.getByRole('button', {name: 'RE-SYNC', exact: true});
  const deleteButton = page.getByRole('button', {name: 'DELETE', exact: true});

  const changeToDropdown = page.getByRole('button', {name: 'CHANGE TO', exact: true});
  const intervalDropdown = page.getByRole('button', {name: 'Interval', exact: true});

  const limitSearchResultsInput = page.getByRole('textbox', {name: 'Limit search results from Address Book List to', exact: true});
  const pageSizeInput = page.getByRole('textbox', {name: 'Page Size', exact: true});
  const galUpdateFrequencyInput = page.getByRole('spinbutton', {name: 'GAL Update Frequency (value)', exact: true});

  const galSyncAccountsTable = page.getByRole('table', {name: 'Global Address List', exact: true});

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
