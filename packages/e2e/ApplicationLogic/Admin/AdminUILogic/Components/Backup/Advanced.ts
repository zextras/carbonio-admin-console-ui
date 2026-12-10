import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class Advanced extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Advanced', exact: true, level: 2}),
  };

  Dropdowns = {
    CompressionLevel: this.page.getByRole('button', {name: 'Compression Level', exact: true}),
  };

  Toggles = {
    LdapDump: this.page.getByRole('switch', {name: 'LDAP Dump', exact: true}),
    StoreServerConfiguration: this.page.getByRole('switch', {name: 'Store Server Configuration in the backup', exact: true}),
    PurgeOldConfigurations: this.page.getByRole('switch', {name: 'Purge Old Configurations', exact: true}),
    SaveIndex: this.page.getByRole('switch', {name: 'Save Index', exact: true}),
    FlashMetadataInDisk: this.page.getByRole('switch', {name: 'Flash metadata in the disk at every save', exact: true}),
    ArchiveUserMetadataFolder: this.page.getByRole('switch', {name: 'Archive user metadata folder in the remote backup', exact: true}),
  };

  Inputs = {
    LatencyHighThreshold: this.page.getByRole('textbox', {name: 'Latency High Threshold (ms)', exact: true}),
    LatencyLowThreshold: this.page.getByRole('textbox', {name: 'Latency Low Threshold (ms)', exact: true}),
    MetadataSize: this.page.getByRole('textbox', {name: 'Metadata Size', exact: true}),
    MaxOperationsAccount: this.page.getByRole('textbox', {name: 'Max Operations / Account', exact: true}),
    ThreadsForItems: this.page.getByRole('textbox', {name: 'Threads For Items', exact: true}),
    ThreadsForAccount: this.page.getByRole('textbox', {name: 'Threads For Account', exact: true}),
  };

  async isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled(this.Toggles.LdapDump);
    await this.isEnabled(this.Toggles.StoreServerConfiguration);
    await this.isEnabled(this.Toggles.PurgeOldConfigurations);
    await this.isDisabled(this.Toggles.SaveIndex);
    await this.isDisabled(this.Toggles.FlashMetadataInDisk);
    await this.isEnabled(this.Toggles.ArchiveUserMetadataFolder);
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.LatencyHighThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.LatencyLowThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.MetadataSize).not.toBeEmpty();
    await expect.soft(this.Inputs.MaxOperationsAccount).not.toBeEmpty();
    await expect.soft(this.Inputs.ThreadsForItems).not.toBeEmpty();
    await expect.soft(this.Inputs.ThreadsForAccount).not.toBeEmpty();
  }

  async checkDropdownsVisible() {
    await expect.soft(this.Dropdowns.CompressionLevel).toBeVisible();
  }
}
