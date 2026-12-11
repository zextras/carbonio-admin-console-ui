import {type Locator, type Page, expect} from '@playwright/test';

export function advancedCos(page: Page) {
  const title = page.getByRole('heading', {name: 'Advanced', exact: true, level: 2});

  // Accessibility gap: the Failed Login Policy and Timeout Policy "Time Range" selects all have the same name and
  // no named section to scope them (carbonio-admin-console-ui
  // apps/admin-ui-cos/src/views/cos/advanced/sections/failed-login-policy.tsx:142,180, fields/time-field-group.tsx:70).
  const timeToLockoutDropdown = page.getByRole('button', {name: 'Time Range', exact: true}).nth(0);
  const timeWindowToFailLoginDropdown = page.getByRole('button', {name: 'Time Range', exact: true}).nth(1);

  const enableDisableBackupSwitch = page.getByRole('switch', {name: 'Enable / Disable Backup', exact: true});
  const allowUserToRestoreMessagesSwitch = page.getByRole('switch', {name: 'Allow user to restore messages', exact: true});
  const unlimitedQuotaSwitch = page.getByRole('switch', {name: 'Unlimited quota', exact: true});
  const preventUserFromChangingPasswordSwitch = page.getByRole('switch', {name: 'Prevent user from changing password', exact: true});

  const maxCharactersForForwardingAddressInput = page.getByRole('textbox', {name: 'Max characters for a forwarding address', exact: true});
  const maxNumberOfForwardingAddressesInput = page.getByRole('textbox', {name: 'Max number of forwarding addresses', exact: true});
  const maxContactsAllowedInFolderInput = page.getByRole('textbox', {name: 'Max contacts allowed in the folder', exact: true});
  const minimumPasswordLengthInput = page.getByRole('textbox', {name: 'Minimum password length', exact: true});
  const maximumPasswordLengthInput = page.getByRole('textbox', {name: 'Maximum password length', exact: true});
  const minimumUpperCaseCharactersInput = page.getByRole('textbox', {name: 'Minimum upper case characters', exact: true});
  const minimumLowerCaseCharactersInput = page.getByRole('textbox', {name: 'Minimum lower case characters', exact: true});
  const numberOfConsecutiveFailedLoginsAllowedInput = page.getByRole('textbox', {name: 'Number of consecutive failed logins allowed', exact: true});
  const timeToLockoutTheAccountInput = page.getByRole('textbox', {name: 'Time to lockout the account', exact: true});
  const timeWindowFailedLoginsInput = page.getByRole('textbox', {name: 'Time window in which the failed logins must occur to lock the account:', exact: true});

  async function isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled(enableDisableBackupSwitch);
    await isDisabled(allowUserToRestoreMessagesSwitch);
    await isEnabled(unlimitedQuotaSwitch);
    await isDisabled(preventUserFromChangingPasswordSwitch);
  }

  async function checkInputsNotEmpty() {
    await expect.soft(maxCharactersForForwardingAddressInput).not.toBeEmpty();
    await expect.soft(maxNumberOfForwardingAddressesInput).not.toBeEmpty();
    await expect.soft(maxContactsAllowedInFolderInput).not.toBeEmpty();
    await expect.soft(minimumPasswordLengthInput).not.toBeEmpty();
    await expect.soft(maximumPasswordLengthInput).not.toBeEmpty();
    await expect.soft(minimumUpperCaseCharactersInput).not.toBeEmpty();
    await expect.soft(minimumLowerCaseCharactersInput).not.toBeEmpty();
  }

  async function checkInputsDisabled() {
    await expect.soft(numberOfConsecutiveFailedLoginsAllowedInput).toBeDisabled();
    await expect.soft(timeToLockoutTheAccountInput).toBeDisabled();
    await expect.soft(timeWindowFailedLoginsInput).toBeDisabled();
  }

  async function checkDropdownsVisible() {
    await expect.soft(timeToLockoutDropdown).toBeVisible();
    await expect.soft(timeWindowToFailLoginDropdown).toBeVisible();
  }

  return {
    title,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
    checkInputsDisabled,
    checkDropdownsVisible,
  };
}
