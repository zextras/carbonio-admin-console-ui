import {type Locator, type Page, expect} from '@playwright/test';

export function specificServerConfiguration(page: Page) {
  const title = (serverName: string) => page.getByRole('heading', {name: `${serverName} backup configuration`, exact: true, level: 2});

  const initializeBackupButton = page.getByRole('button', {name: 'Initialize Backup', exact: true});
  const setExternalVolumeButton = page.getByRole('button', {name: 'Set external volume', exact: true});
  const forceStartSmartscanNowButton = page.getByRole('button', {name: 'Force start smartscan now', exact: true});
  const forceBackupPurgeNowButton = page.getByRole('button', {name: 'Force backup purge now', exact: true});
  const stopServiceButton = page.getByRole('button', {name: 'Stop service', exact: true});

  const backupEnabledAtStartupSwitch = page.getByRole('switch', {name: 'Backup is enabled at startup', exact: true});
  const enableRealtimeScannerSwitch = page.getByRole('switch', {name: 'Enable Realtime Scanner', exact: true});
  const runSmartscanAtStartupSwitch = page.getByRole('switch', {name: 'Run the Smartscan at startup', exact: true});
  const scheduleSmartscanSwitch = page.getByRole('switch', {name: 'Schedule Smartscan', exact: true});
  const scheduleAutomaticRetentionPoliciesSwitch = page.getByRole('switch', {name: 'Schedule automatic retention policies', exact: true});

  const localVolumeInput = page.getByRole('textbox', {name: 'Local Volume (reload if you changed this value)', exact: true});
  const spaceThresholdInput = page.getByRole('textbox', {name: 'Space Threshold (MB)', exact: true});
  // Each "Schedule" input is in a group named after its switch.
  const schedule = (name: string) =>
    page.getByRole('group', {name, exact: true}).getByRole('textbox', {name: 'Schedule', exact: true});
  const smartscanScheduleInput = schedule('Schedule Smartscan');
  const retentionScheduleInput = schedule('Schedule automatic retention policies');
  const keepDeletedItemsInput = page.getByRole('textbox', {name: 'Keep deleted items in the backup (Days)', exact: true});
  const keepDeletedAccountInput = page.getByRole('textbox', {name: 'Keep deleted account in the backup (Days)', exact: true});

  async function isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled(backupEnabledAtStartupSwitch);
    await isEnabled(enableRealtimeScannerSwitch);
    await isDisabled(runSmartscanAtStartupSwitch);
    await isEnabled(scheduleSmartscanSwitch);
    await isEnabled(scheduleAutomaticRetentionPoliciesSwitch);
  }

  async function checkInputsNotEmpty() {
    await expect.soft(localVolumeInput).not.toBeEmpty();
    await expect.soft(spaceThresholdInput).not.toBeEmpty();
    await expect.soft(smartscanScheduleInput).not.toBeEmpty();
    await expect.soft(retentionScheduleInput).not.toBeEmpty();
    await expect.soft(keepDeletedItemsInput).not.toBeEmpty();
    await expect.soft(keepDeletedAccountInput).not.toBeEmpty();
  }

  async function checkButtonsVisible() {
    await expect.soft(initializeBackupButton).toBeVisible();
    await expect.soft(setExternalVolumeButton).toBeVisible();
    await expect.soft(forceStartSmartscanNowButton).toBeVisible();
    await expect.soft(forceBackupPurgeNowButton).toBeVisible();
    await expect.soft(stopServiceButton).toBeVisible();
  }

  return {
    title,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
    checkButtonsVisible,
  };
}
