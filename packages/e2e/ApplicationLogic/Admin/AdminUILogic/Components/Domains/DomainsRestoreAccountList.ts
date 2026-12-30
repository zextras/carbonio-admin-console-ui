import {type Page} from '@playwright/test';
import {KnownIssueLateTimeout} from '../../../../../TestsLogic/AdminUITests/knownIssues';

// Names from restore-delete-account-*.tsx. ATC02-04-05 is test.fail: it stops on the "Filter Account List"
// input, which stays disabled.
export function domainsRestoreAccountList(page: Page) {
  const dropdownContainer = page.getByRole('listbox');
  const accountsTable = page.getByRole('table', {name: 'Restore Account', exact: true});

  const nextButton = page.getByRole('button', {name: 'NEXT', exact: true});
  const restoreAccountButton = page.getByRole('button', {name: 'Restore Account', exact: true});

  const filterAccountList = page.getByRole('searchbox', {name: 'Filter Account List', exact: true});
  const accountRow = (username: string) => accountsTable.getByRole('row').filter({hasText: username});
  const configEmailAddress = page.getByRole('textbox', {name: 'Email address', exact: true});
  const domainInput = page.getByRole('combobox', {name: 'Domain', exact: true});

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

  return {
    nextButton,
    restoreAccountButton,
    selectDeletedAccount,
    selectEmailAddressAndDomain,
  };
}
