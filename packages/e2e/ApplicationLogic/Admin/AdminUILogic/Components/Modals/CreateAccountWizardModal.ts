import {type Page} from '@playwright/test';

export function createAccountWizardModal(page: Page) {
  const surnameInput = page.getByRole('textbox', {name: 'Surname', exact: true});
  const nameInput = page.getByRole('textbox', {name: 'Name', exact: true});
  const displayNameInput = page.getByRole('textbox', {name: 'Display Name (Auto-fill)', exact: true});
  const passwordInput = page.getByRole('textbox', {name: 'Password', exact: true});
  const repeatPasswordInput = page.getByRole('textbox', {name: 'Repeat Password', exact: true});
  const errorMessage = page.locator('"Auto fill user is disabled"');

  const createWithTheseDataButton = page.getByRole('button', {name: 'CREATE WITH THESE DATA', exact: true});
  const closeButton = page.getByRole('button', {name: 'CLOSE', exact: true});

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
