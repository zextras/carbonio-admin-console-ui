import {expect, type Page} from '@playwright/test';
import {KnownIssueLateTimeout} from '../../../../../TestsLogic/AdminUITests/knownIssues';

// Names from restore-delete-account-*.tsx. ATC02-04-05 is test.fail: it stops on the "Filter Account List"
// input, which stays disabled.
export function domainsRestoreAccountList(page: Page) {
  const dropdownContainer = page.getByRole('listbox');
  const accountsTable = page.getByRole('table', {name: 'Restore Account', exact: true});

  const nextButton = page.getByRole('button', {name: 'NEXT', exact: true});
  // The side menu entry has the same name; only the entry holds a separator.
  const restoreAccountButton = page
    .getByRole('button', {name: 'Restore Account', exact: true})
    .filter({hasNot: page.getByRole('separator')});

  const filterAccountList = page.getByRole('searchbox', {name: 'Filter Account List', exact: true});
  const accountRow = (username: string) => accountsTable.getByRole('row').filter({hasText: username});
  const accountCheckbox = (username: string) =>
    accountRow(username).getByRole('checkbox', {name: 'Select row', exact: true});
  const rowsPerPageSelect = page.getByRole('combobox', {name: 'Rows per page', exact: true});
  const nextPageButton = page.getByRole('button', {name: 'Next page', exact: true});
  // The line under the table: "3 results", or the rows shown, "11–15 of 15".
  const footerText = (text: string) => page.getByText(text, {exact: true});

  const backButton = page.getByRole('button', {name: 'BACK', exact: true});
  const configEmailAddress = page.getByRole('textbox', {name: 'E-mail address', exact: true});
  const domainInput = page.getByRole('combobox', {name: 'Domain', exact: true});
  const dateInput = page.getByRole('textbox', {name: 'Date', exact: true});
  const applyHsmSwitch = page.getByRole('switch', {name: 'Apply HSM Policies after the restore', exact: true});
  // The field is read-only: the calendar opens from its button.
  const calendarButton = page.getByRole('button', {name: 'Calendar', exact: true});
  // The calendar names a day by its full date, and today's starts with "Today".
  const todayButton = page.getByRole('button', {name: /^Today, /});

  async function selectDeletedAccount(name: string) {
    // Known failure (ATC02-04-05): the list of deleted accounts never loads and the input stays disabled. The
    // list arrives with a later request.
    await filterAccountList.click({timeout: KnownIssueLateTimeout});
    await filterAccountList.fill(name);
    await accountRow(name).click();
  }

  async function selectEmailAddressAndDomain(emailAddress: string, domain: string) {
    await configEmailAddress.click();
    await configEmailAddress.fill(emailAddress);
    await domainInput.fill(domain);
    await dropdownContainer.getByRole('option', {name: domain, exact: true}).click();
  }

  async function selectTodayAsRestoreDate() {
    await calendarButton.click();
    await todayButton.click();
    await expect(dateInput, 'The restore date should be set').toHaveValue(/^\d{2}\/\d{2}\/\d{4}$/);
  }

  return {
    filterAccountList,
    accountRow,
    accountCheckbox,
    rowsPerPageSelect,
    nextPageButton,
    footerText,
    nextButton,
    backButton,
    restoreAccountButton,
    configEmailAddress,
    applyHsmSwitch,
    selectTodayAsRestoreDate,
    selectDeletedAccount,
    selectEmailAddressAndDomain,
  };
}
