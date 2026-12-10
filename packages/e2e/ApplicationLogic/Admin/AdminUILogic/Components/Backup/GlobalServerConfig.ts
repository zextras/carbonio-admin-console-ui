import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class GlobalServerConfig extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Server Config', exact: true, level: 2}),
  };

  Toggles = {
    EnableRealtimeScanner: this.page.getByRole('switch', {name: 'Enable Realtime Scanner', exact: true}),
    BackupEnabledAtStartup: this.page.getByRole('switch', {name: 'Backup is enabled at the startup', exact: true}),
    RunSmartscanAtStartup: this.page.getByRole('switch', {name: 'Run the Smartscan at the startup', exact: true}),
    ScheduleSmartscan: this.page.getByRole('switch', {name: 'Schedule Smartscan', exact: true}),
    ScheduleBackupPurge: this.page.getByRole('switch', {name: 'Schedule Backup Purge', exact: true}),
  };

  Inputs = {
    BackupPath: this.page.getByRole('textbox', {name: 'Backup Path', exact: true}),
    MinimumSpaceThreshold: this.page.getByRole('textbox', {name: 'Minimum Space Threshold (MB)', exact: true}),
    LocalMetadataThreshold: this.page.getByRole('textbox', {name: 'Local Metadata Threshold (MB)', exact: true}),
    // Accessibility gap: both "Schedule" inputs have the same name and no named section to scope them
    // (carbonio-admin-console-ui apps/admin-ui-backup/src/views/backup/default-setting/backup-server-config.tsx:200,237).
    SmartscanSchedule: this.page.getByRole('textbox', {name: 'Schedule', exact: true}).nth(0),
    BackupPurgeSchedule: this.page.getByRole('textbox', {name: 'Schedule', exact: true}).nth(1),
    KeepDeletedItems: this.page.getByRole('textbox', {name: 'Keep deleted items in the backup (Days)', exact: true}),
    KeepDeletedAccounts: this.page.getByRole('textbox', {name: 'Keep deleted accounts in the backup (Days)', exact: true}),
  };

  async isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled(this.Toggles.EnableRealtimeScanner);
    await this.isEnabled(this.Toggles.BackupEnabledAtStartup);
    await this.isDisabled(this.Toggles.RunSmartscanAtStartup);
    await this.isEnabled(this.Toggles.ScheduleSmartscan);
    await this.isEnabled(this.Toggles.ScheduleBackupPurge);
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.BackupPath).not.toBeEmpty();
    await expect.soft(this.Inputs.MinimumSpaceThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.LocalMetadataThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.SmartscanSchedule).not.toBeEmpty();
    await expect.soft(this.Inputs.BackupPurgeSchedule).not.toBeEmpty();
    await expect.soft(this.Inputs.KeepDeletedItems).not.toBeEmpty();
    await expect.soft(this.Inputs.KeepDeletedAccounts).not.toBeEmpty();
  }
}
