import {type Locator, type Page} from '@playwright/test';

const ACCOUNT_PANEL_REQUESTS = 2;

export function domainsAccountsList(page: Page) {
  const tableContainer = page.getByRole('table', {name: 'Accounts', exact: true});

  const createAccountButton = page.getByRole('button', {name: 'Add account', exact: true});

  const title = page.getByRole('heading', {name: 'Accounts', exact: true});
  const searchInput = page.getByRole('searchbox', {name: `I'm looking for this account…`, exact: true});
  const accountRow = (username: string) => tableContainer.getByRole('row').filter({hasText: username});
  const accountRowPartial = (partialName: string) => tableContainer.getByRole('row').filter({hasText: partialName});
  const accountNameCell = (email: string) => tableContainer.getByRole('cell').filter({has: page.getByRole('button', {name: `Edit name for ${email}`, exact: true})});
  const accountRole = (role: string) => tableContainer.getByRole('cell').filter({hasText: role});

  async function chooseAccountName(name: string) {
    await searchInput.click();
    await searchInput.fill(name);
    await OpenAccountPanel(accountRow(name));
  }

  async function chooseAccountNamePartial(partialName: string) {
    await searchInput.click();
    await searchInput.fill(partialName);
    await OpenAccountPanel(accountRowPartial(partialName));
  }

  // The panel shows its tabs before the account is loaded, and the loaded values then replace
  // whatever was read or typed meanwhile: a switch reads "off", typed text is lost. Under load
  // that happens within a test's first clicks, so wait for the account first.
  async function OpenAccountPanel(row: Locator) {
    let responses = 0;
    const loaded = page.waitForResponse(
      (response) => response.url().endsWith('/GetAccountRequest') && ++responses === ACCOUNT_PANEL_REQUESTS,
    );
    await row.click();
    await loaded;
  }

  return {
    createAccountButton,
    title,
    searchInput,
    accountRow,
    accountNameCell,
    accountRole,
    chooseAccountName,
    chooseAccountNamePartial,
  };
}
