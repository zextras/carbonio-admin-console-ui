import {type Locator, type Page, expect} from '@playwright/test';

export function globalServerConfig(page: Page) {
  const title = page.getByRole('heading', {name: 'Server Config', exact: true, level: 2});

  const enableRealtimeScannerSwitch = page.getByRole('switch', {name: 'Enable Realtime Scanner', exact: true});
  const backupEnabledAtStartupSwitch = page.getByRole('switch', {name: 'Backup is enabled at the startup', exact: true});
  const runSmartscanAtStartupSwitch = page.getByRole('switch', {name: 'Run the Smartscan at the startup', exact: true});
  const scheduleSmartscanSwitch = page.getByRole('switch', {name: 'Schedule Smartscan', exact: true});
  const scheduleBackupPurgeSwitch = page.getByRole('switch', {name: 'Schedule Backup Purge', exact: true});

  const backupPathInput = page.getByRole('textbox', {name: 'Backup Path', exact: true});
  const minimumSpaceThresholdInput = page.getByRole('textbox', {name: 'Minimum Space Threshold (MB)', exact: true});
  const localMetadataThresholdInput = page.getByRole('textbox', {name: 'Local Metadata Threshold (MB)', exact: true});
  // Accessibility gap: both "Schedule" inputs have the same name and no named section to scope them
  // (carbonio-admin-console-ui apps/admin-ui-backup/src/views/backup/default-setting/backup-server-config.tsx:200,237).
  const smartscanScheduleInput = page.getByRole('textbox', {name: 'Schedule', exact: true}).nth(0);
  const backupPurgeScheduleInput = page.getByRole('textbox', {name: 'Schedule', exact: true}).nth(1);
  const keepDeletedItemsInput = page.getByRole('textbox', {name: 'Keep deleted items in the backup (Days)', exact: true});
  const keepDeletedAccountsInput = page.getByRole('textbox', {name: 'Keep deleted accounts in the backup (Days)', exact: true});

  async function isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled(enableRealtimeScannerSwitch);
    await isEnabled(backupEnabledAtStartupSwitch);
    await isDisabled(runSmartscanAtStartupSwitch);
    await isEnabled(scheduleSmartscanSwitch);
    await isEnabled(scheduleBackupPurgeSwitch);
  }

  async function checkInputsNotEmpty() {
    await expect.soft(backupPathInput).not.toBeEmpty();
    await expect.soft(minimumSpaceThresholdInput).not.toBeEmpty();
    await expect.soft(localMetadataThresholdInput).not.toBeEmpty();
    await expect.soft(smartscanScheduleInput).not.toBeEmpty();
    await expect.soft(backupPurgeScheduleInput).not.toBeEmpty();
    await expect.soft(keepDeletedItemsInput).not.toBeEmpty();
    await expect.soft(keepDeletedAccountsInput).not.toBeEmpty();
  }

  return {
    title,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
  };
}
