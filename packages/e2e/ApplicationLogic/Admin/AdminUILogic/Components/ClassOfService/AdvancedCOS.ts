import {type Locator, type Page, expect} from '@playwright/test';

export function advancedCos(page: Page) {
  const title = page.getByRole('heading', {name: 'Advanced', exact: true, level: 2});

  // Each time field is a group named by its label, holding its "Time Range" select.
  const timeRange = (field: string) =>
    page.getByRole('group', {name: field, exact: true}).getByRole('button', {name: 'Time Range', exact: true});
  const timeToLockoutDropdown = timeRange('Time to lockout the account');
  const timeWindowToFailLoginDropdown = timeRange('Time window in which the failed logins must occur to lock the account:');

  const enableDisableBackupSwitch = page.getByRole('switch', {name: 'Enable / Disable Backup', exact: true});
  const allowUserToRestoreMessagesSwitch = page.getByRole('switch', {name: 'Allow user to restore messages', exact: true});
  const unlimitedQuotaSwitch = page.getByRole('switch', {name: 'Unlimited quota', exact: true});
  const preventUserFromChangingPasswordSwitch = page.getByRole('switch', {name: 'Prevent user from changing password', exact: true});

  const totalQuotaInput = page.getByRole('spinbutton', {name: 'Total quota(GB)', exact: true});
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

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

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

  // The select shows the unit of its attribute's value: the default COS has 1h for both
  // (zimbraPasswordLockoutDuration, zimbraPasswordLockoutFailureLifetime).
  async function checkDefaultDropdownValues() {
    await expect.soft(timeToLockoutDropdown, 'Time to lockout should be in hours').toHaveText('Hours');
    await expect.soft(timeWindowToFailLoginDropdown, 'The failed logins time window should be in hours').toHaveText('Hours');
  }

  return {
    title,
    totalQuotaInput,
    saveButton,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
    checkInputsDisabled,
    checkDefaultDropdownValues,
  };
}
