import {expect, type Page} from '@playwright/test';
import {accountDialog} from './DomainsUserNameModal';

// The rights a delegate can get in the simplified view. They are checkboxes without a checkbox
// role (an icon and a text), so they are found by their text in the "Rights to add" group.
export type SimplifiedRight = 'Read / Write' | 'Read Only' | 'Send' | 'Send on Behalf of';

// The options of "What rights will the delegate have?" in the add-delegate wizard.
export type WizardRights =
  | 'Send Mails only (no access to folders)'
  | 'Read Mails only (no rights to send mails)'
  | 'Send and Read Mails (no rights to create folders / manage mails)';

export function userNameDelegatesTab(page: Page) {
  const dialog = accountDialog(page);
  const delegateRow = (table: string, userName: string) =>
    dialog.getByRole('table', {name: table, exact: true}).getByRole('row').filter({hasText: userName});

  const readWriteSection = (userName: string) => delegateRow('Accounts with Read/Write rights', userName);
  const sendSection = (userName: string) => delegateRow('Account with SendAs/SendonBehalf rights on', userName);

  // Simplified view (the one the tab opens with).
  // A textbox until it has suggestions, a combobox after: found by its placeholder.
  const accountsInput = dialog.getByPlaceholder('Start typing an Account / Group to add it to the rights', {
    exact: true,
  });
  const simplifiedRight = (right: SimplifiedRight) =>
    dialog.getByRole('group', {name: 'Rights to add', exact: true}).getByText(right, {exact: true});
  const addWithSelectedRightsButton = dialog.getByRole('button', {
    name: 'ADD THE ACCOUNT / GROUP WITH SELECTED RIGHTS',
    exact: true,
  });

  // Types the account's address and picks it from the suggestions, which makes it a chip.
  async function pickAccountSuggestion(account: string) {
    await accountsInput.pressSequentially(account);
    await page.getByRole('menu').getByRole('menuitem', {name: account, exact: true}).click();
    await expect(dialog.getByText(account, {exact: true}), `${account} should be a chip`).toBeVisible();
  }

  // Types the account's address and presses Enter once the console has searched for it, which
  // makes it a chip without the suggestions.
  async function addAccountChip(account: string) {
    const searched = page.waitForResponse(
      (response) =>
        response.url().endsWith('/SearchDirectoryRequest') && (response.request().postData() ?? '').includes(account),
    );
    await accountsInput.pressSequentially(account);
    await searched;
    await accountsInput.press('Enter');
    await expect(dialog.getByText(account, {exact: true}), `${account} should be a chip`).toBeVisible();
  }

  // Backspace in the empty accounts input removes the last chip, as a user does.
  async function removeLastAccountChip(account: string) {
    await accountsInput.press('Backspace');
    await expect(dialog.getByText(account, {exact: true}), `The chip ${account} should be removed`).toBeHidden();
  }

  // Advanced view. The link that switches to it reads "Switch to Simplified View" while the
  // simplified view is shown (the console's translation has the two labels the other way round).
  const switchViewLink = dialog.getByText(/^Switch to (Simplified|Advanced) View$/);
  const delegatesTable = dialog.getByRole('table', {name: 'Delegates', exact: true});
  const advancedRow = (userName: string) => delegatesTable.getByRole('row').filter({hasText: userName});
  const addNewButton = dialog.getByRole('button', {name: 'ADD NEW', exact: true});
  const editButton = dialog.getByRole('button', {name: 'EDIT', exact: true});
  const removeButton = dialog.getByRole('button', {name: 'REMOVE', exact: true});

  async function openAdvancedView() {
    await switchViewLink.click();
    await expect(addNewButton, 'The advanced view should be shown').toBeVisible();
  }

  // Add-delegate wizard of the advanced view.
  const wizardTitle = dialog.getByRole('heading', {name: 'Add user on Delegates List', exact: true});
  const nextButton = dialog.getByRole('button', {name: 'NEXT', exact: true});
  const wizardAddButton = dialog.getByRole('button', {name: 'ADD', exact: true});
  const granteeInput = dialog.getByRole('combobox', {name: 'Search here for an Account', exact: true});
  const rightsSelect = dialog.getByRole('button', {name: 'What rights will the delegate have?', exact: true});
  const sendAsRadio = dialog.getByRole('radio', {name: /^Send as \(recipients will display this sender email /});
  const allFoldersRadio = dialog.getByRole('radio', {
    name: 'All Folders (it includes also folders that will be created later on)',
    exact: true,
  });

  async function selectGrantee(account: string) {
    await granteeInput.pressSequentially(account);
    await page.getByRole('listbox').getByRole('option', {name: account, exact: true}).click();
  }

  async function selectRights(rights: WizardRights) {
    await rightsSelect.click();
    await page.getByRole('listbox').getByRole('option', {name: rights, exact: true}).click();
  }

  return {
    readWriteSection,
    sendSection,
    accountsInput,
    simplifiedRight,
    addWithSelectedRightsButton,
    pickAccountSuggestion,
    addAccountChip,
    removeLastAccountChip,
    delegatesTable,
    advancedRow,
    addNewButton,
    editButton,
    removeButton,
    openAdvancedView,
    wizardTitle,
    nextButton,
    wizardAddButton,
    sendAsRadio,
    allFoldersRadio,
    selectGrantee,
    selectRights,
  };
}
