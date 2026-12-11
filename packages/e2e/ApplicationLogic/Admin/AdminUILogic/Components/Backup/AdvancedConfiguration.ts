import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class AdvancedConfiguration extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Advanced', exact: true, level: 2}),
  };

  Buttons = {
    CheckLdap: this.page.getByRole('button', {name: 'Check ldap', exact: true}),
  };

  // Labels with a plural or a different case come from the deployed translations; the console's
  // own fallback text is singular (server-advanced/sections), so the locators accept both.
  Toggles = {
    LdapDump: this.page.getByRole('switch', {name: 'LDAP Dump', exact: true}),
    IncludeServerConfiguration: this.page.getByRole('switch', {name: 'Include server configuration', exact: true}),
    PurgeOldConfigurations: this.page.getByRole('switch', {name: /^Purge old configurations?$/}),
    IncludeIndex: this.page.getByRole('switch', {name: 'Include index', exact: true}),
    AppendMetadataInsteadOfRewrite: this.page.getByRole('switch', {name: 'Append metadata instead of rewrite (faster but dangerous)', exact: true}),
    ArchiveUserMetadataFolder: this.page.getByRole('switch', {name: 'Archive user metadata folder in the remote backup', exact: true}),
  };

  Inputs = {
    LatencyHighThreshold: this.page.getByRole('textbox', {name: 'Latency High Threshold (ms)', exact: true}),
    LatencyLowThreshold: this.page.getByRole('textbox', {name: 'Latency Low Threshold (ms)', exact: true}),
    MaximumMetadataSize: this.page.getByRole('textbox', {name: 'Maximum Metadata Size (MB)', exact: true}),
    MaxOperationsPerAccount: this.page.getByRole('textbox', {name: /^Maximum Operations? per Account$/}),
    CompressionLevel: this.page.getByRole('textbox', {name: 'Compression Level', exact: true}),
    ThreadNumbersForItems: this.page.getByRole('textbox', {name: /^Thread numbers? for items$/}),
    ThreadNumbersForAccounts: this.page.getByRole('textbox', {name: /^Thread numbers? for accounts$/}),
  };

  async isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled(this.Toggles.LdapDump);
    await this.isEnabled(this.Toggles.IncludeServerConfiguration);
    await this.isEnabled(this.Toggles.PurgeOldConfigurations);
    await this.isDisabled(this.Toggles.IncludeIndex);
    await this.isDisabled(this.Toggles.AppendMetadataInsteadOfRewrite);
    await this.isEnabled(this.Toggles.ArchiveUserMetadataFolder);
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.LatencyHighThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.LatencyLowThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.MaximumMetadataSize).not.toBeEmpty();
    await expect.soft(this.Inputs.MaxOperationsPerAccount).not.toBeEmpty();
    await expect.soft(this.Inputs.ThreadNumbersForItems).not.toBeEmpty();
    await expect.soft(this.Inputs.ThreadNumbersForAccounts).not.toBeEmpty();
  }
}
