import {type Page} from '@playwright/test';

export function createAccountWizardModal(page: Page) {
  const dialog = page.getByRole('dialog', {name: 'Create Account Wizard', exact: true});

  const surnameInput = dialog.getByRole('textbox', {name: 'Surname', exact: true});
  const nameInput = dialog.getByRole('textbox', {name: 'Name', exact: true});
  const displayNameInput = dialog.getByRole('textbox', {name: 'Display Name (Auto-fill)', exact: true});
  const passwordInput = dialog.getByRole('textbox', {name: 'Password', exact: true});
  const repeatPasswordInput = dialog.getByRole('textbox', {name: 'Repeat Password', exact: true});
  const errorMessage = dialog.getByText('Auto fill user is disabled', {exact: true});

  const createWithTheseDataButton = dialog.getByRole('button', {name: 'CREATE WITH THESE DATA', exact: true});
  const closeButton = dialog.getByRole('button', {name: 'CLOSE', exact: true});

  return {
    surnameInput,
    nameInput,
    displayNameInput,
    passwordInput,
    repeatPasswordInput,
    errorMessage,
    createWithTheseDataButton,
    closeButton,
  };
}
