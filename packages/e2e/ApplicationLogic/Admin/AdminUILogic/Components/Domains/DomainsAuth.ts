import {type Locator, type Page, expect} from '@playwright/test';

export function domainsAuth(page: Page) {
  const title = page.getByRole('heading', {name: 'Authentication', exact: true});

  const dropdownContainer = page.getByRole('listbox');

  const authMethodDropdown = page.getByRole('button', {name: 'Your Auth Method is', exact: true});

  const urlInput = page.getByRole('textbox', {name: 'URL', exact: true});
  const filterInput = page.getByRole('textbox', {name: 'Filter', exact: true});
  const basicSearchInput = page.getByRole('textbox', {name: 'Basic Search', exact: true});
  const searchBindUserInput = page.getByRole('textbox', {name: 'Search Bind User', exact: true});
  const searchBindPasswordInput = page.getByRole('textbox', {name: 'Search Bind Password', exact: true});
  const userNameInput = page.getByRole('textbox', {name: 'User Name', exact: true});
  const passwordInput = page.getByRole('textbox', {name: 'Password', exact: true});
  const endpointPasswordChangeInput = page.getByRole('textbox', {name: 'Endpoint to be used for password change', exact: true});

  const loginAndVerifyButton = page.getByRole('button', {name: 'LOGIN AND VERIFY', exact: true});

  const showForgotPasswordLinkSwitch = page.getByRole('switch', {name: 'Show "Forget Password" link in the login page', exact: true});
  const enableSecureConnectionSwitch = page.getByRole('switch', {name: 'Enable Secure Connection (StartTLS/SSL)', exact: true});

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isDisabled(showForgotPasswordLinkSwitch);
    await isDisabled(enableSecureConnectionSwitch);
  }

  async function checkInputsVisibility() {
    await expect(urlInput).toBeVisible();
    await expect(filterInput).toBeVisible();
    await expect(basicSearchInput).toBeVisible();
    await expect(searchBindUserInput).toBeVisible();
    await expect(searchBindPasswordInput).toBeVisible();
    await expect(userNameInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(endpointPasswordChangeInput).toBeVisible();
  }

  return {
    title,
    dropdownContainer,
    authMethodDropdown,
    loginAndVerifyButton,
    checkDefaultToggleStates,
    checkInputsVisibility,
  };
}
