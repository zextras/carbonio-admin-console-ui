import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { expect, Locator, Page } from '@playwright/test';

export class SpecificServerConfiguration extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }
      
  Elements = {
    Title: (serverName: string) => this.page.getByRole('heading', {name: `${serverName} backup configuration`, exact: true, level: 2}),
  };

  Buttons = {
    InitializeBackup: this.page.getByRole('button', {name: 'Initialize Backup'}),
    SetExternalVolume: this.page.getByRole('button', {name: 'Set external volume'}),
    ForceStartSmartscanNow: this.page.getByRole('button', {name: 'Force start smartscan now'}),
    ForceBackupPurgeNow: this.page.getByRole('button', {name: 'Force backup purge now'}),
    StopService: this.page.getByRole('button', {name: 'Stop Service'}),
  };

  Toggles = {
    BackupEnabledAtStartup: this.page.getByRole('switch', {name: 'Backup is enabled at startup', exact: true}),
    EnableRealtimeScanner: this.page.getByRole('switch', {name: 'Enable RealTime Scanner', exact: true}),
    RunSmartscanAtStartup: this.page.getByRole('switch', {name: 'Run the Smartscan at startup', exact: true}),
    ScheduleSmartscan: this.page.getByRole('switch', {name: 'Schedule Smartscan', exact: true}),
    ScheduleAutomaticRetentionPolicies: this.page.getByRole('switch', {name: 'Schedule automatic retention policies', exact: true}),
  };

  Inputs = {
    LocalVolume: this.page.getByRole('textbox', {name: 'Local Volume (reload if you changed this value)', exact: true}),
    SpaceThreshold: this.page.getByRole('textbox', {name: 'Space Threshold (MB)', exact: true}),
    // Accessibility gap: both "Schedule" inputs have the same name and no named section to scope them
    // (carbonio-admin-console-ui apps/admin-ui-backup/src/views/backup/configuration/sections/smart-scan-config.tsx:72,
    // data-retention.tsx:76).
    SmartscanSchedule: this.page.getByRole('textbox', {name: 'Schedule', exact: true}).nth(0),
    RetentionSchedule: this.page.getByRole('textbox', {name: 'Schedule', exact: true}).nth(1),
    KeepDeletedItems: this.page.getByRole('textbox', {name: 'Keep deleted items in the backup (Days)', exact: true}),
    KeepDeletedAccount: this.page.getByRole('textbox', {name: 'Keep deleted account in the backup (Days)', exact: true}),
  };

  async isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled(this.Toggles.BackupEnabledAtStartup);
    await this.isEnabled(this.Toggles.EnableRealtimeScanner);
    await this.isDisabled(this.Toggles.RunSmartscanAtStartup);
    await this.isEnabled(this.Toggles.ScheduleSmartscan);
    await this.isEnabled(this.Toggles.ScheduleAutomaticRetentionPolicies);
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.LocalVolume).not.toBeEmpty();
    await expect.soft(this.Inputs.SpaceThreshold).not.toBeEmpty();
    await expect.soft(this.Inputs.SmartscanSchedule).not.toBeEmpty();
    await expect.soft(this.Inputs.RetentionSchedule).not.toBeEmpty();
    await expect.soft(this.Inputs.KeepDeletedItems).not.toBeEmpty();
    await expect.soft(this.Inputs.KeepDeletedAccount).not.toBeEmpty();
  }

  async checkButtonsVisible() {
    await expect.soft(this.Buttons.InitializeBackup).toBeVisible();
    await expect.soft(this.Buttons.SetExternalVolume).toBeVisible();
    await expect.soft(this.Buttons.ForceStartSmartscanNow).toBeVisible();
    await expect.soft(this.Buttons.ForceBackupPurgeNow).toBeVisible();
    await expect.soft(this.Buttons.StopService).toBeVisible();
  }
}
