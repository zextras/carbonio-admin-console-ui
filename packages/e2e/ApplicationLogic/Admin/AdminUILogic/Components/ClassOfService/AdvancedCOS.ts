import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class AdvancedCOS extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Advanced', exact: true, level: 2}),
  };

  // Accessibility gap: the Failed Login Policy and Timeout Policy "Time Range" selects all have the same name and
  // no named section to scope them (carbonio-admin-console-ui
  // apps/admin-ui-cos/src/views/cos/advanced/sections/failed-login-policy.tsx:142,180, fields/time-field-group.tsx:70).
  Dropdowns = {
    TimeToLockout: this.page.getByRole('button', {name: 'Time Range', exact: true}).nth(0),
    TimeWindowToFailLogin: this.page.getByRole('button', {name: 'Time Range', exact: true}).nth(1),
  };

  Toggles = {
    EnableDisableBackup: this.page.getByRole('switch', {name: 'Enable / Disable Backup', exact: true}),
    AllowUserToRestoreMessages: this.page.getByRole('switch', {name: 'Allow user to restore messages', exact: true}),
    UnlimitedQuota: this.page.getByRole('switch', {name: 'Unlimited quota', exact: true}),
    PreventUserFromChangingPassword: this.page.getByRole('switch', {name: 'Prevent user from changing password', exact: true}),
  };

  Inputs = {
    MaxCharactersForForwardingAddress: this.page.getByRole('textbox', {name: 'Max characters for a forwarding address', exact: true}),
    MaxNumberOfForwardingAddresses: this.page.getByRole('textbox', {name: 'Max number of forwarding addresses', exact: true}),
    TotalQuotaGb: this.page.getByRole('textbox', {name: 'Total quota(GB)', exact: true}),
    MaxContactsAllowedInFolder: this.page.getByRole('textbox', {name: 'Max contacts allowed in the folder', exact: true}),
    MinimumPasswordLength: this.page.getByRole('textbox', {name: 'Minimum password length', exact: true}),
    MaximumPasswordLength: this.page.getByRole('textbox', {name: 'Maximum password length', exact: true}),
    MinimumUpperCaseCharacters: this.page.getByRole('textbox', {name: 'Minimum upper case characters', exact: true}),
    MinimumLowerCaseCharacters: this.page.getByRole('textbox', {name: 'Minimum lower case characters', exact: true}),
    NumberOfConsecutiveFailedLoginsAllowed: this.page.getByRole('textbox', {name: 'Number of consecutive failed logins allowed', exact: true}),
    TimeToLockoutTheAccount: this.page.getByRole('textbox', {name: 'Time to lockout the account', exact: true}),
    TimeWindowFailedLogins: this.page.getByRole('textbox', {name: 'Time window in which the failed logins must occur to lock the account:', exact: true}),
  };

  async isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled(this.Toggles.EnableDisableBackup);
    await this.isDisabled(this.Toggles.AllowUserToRestoreMessages);
    await this.isEnabled(this.Toggles.UnlimitedQuota);
    await this.isDisabled(this.Toggles.PreventUserFromChangingPassword);
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.MaxCharactersForForwardingAddress).not.toBeEmpty();
    await expect.soft(this.Inputs.MaxNumberOfForwardingAddresses).not.toBeEmpty();
    await expect.soft(this.Inputs.MaxContactsAllowedInFolder).not.toBeEmpty();
    await expect.soft(this.Inputs.MinimumPasswordLength).not.toBeEmpty();
    await expect.soft(this.Inputs.MaximumPasswordLength).not.toBeEmpty();
    await expect.soft(this.Inputs.MinimumUpperCaseCharacters).not.toBeEmpty();
    await expect.soft(this.Inputs.MinimumLowerCaseCharacters).not.toBeEmpty();
  }

  async checkInputsDisabled() {
    await expect.soft(this.Inputs.NumberOfConsecutiveFailedLoginsAllowed).toBeDisabled();
    await expect.soft(this.Inputs.TimeToLockoutTheAccount).toBeDisabled();
    await expect.soft(this.Inputs.TimeWindowFailedLogins).toBeDisabled();
  }

  async checkDropdownsVisible() {
    await expect.soft(this.Dropdowns.TimeToLockout).toBeVisible();
    await expect.soft(this.Dropdowns.TimeWindowToFailLogin).toBeVisible();
  }
}
