import {type Locator, type Page, expect} from '@playwright/test';

export function advanced(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const compressionLevelDropdown = page.getByRole('button', {name: 'Compression Level', exact: true});

  const ldapDumpSwitch = page.getByRole('switch', {name: 'LDAP Dump', exact: true});
  const storeServerConfigurationSwitch = page.getByRole('switch', {name: 'Store Server Configuration in the backup', exact: true});
  const purgeOldConfigurationsSwitch = page.getByRole('switch', {name: 'Purge Old Configurations', exact: true});
  const saveIndexSwitch = page.getByRole('switch', {name: 'Save Index', exact: true});
  const flashMetadataInDiskSwitch = page.getByRole('switch', {name: 'Flash metadata in the disk at every save', exact: true});
  const archiveUserMetadataFolderSwitch = page.getByRole('switch', {name: 'Archive user metadata folder in the remote backup', exact: true});

  const latencyHighThresholdInput = page.getByRole('textbox', {name: 'Latency High Threshold (ms)', exact: true});
  const latencyLowThresholdInput = page.getByRole('textbox', {name: 'Latency Low Threshold (ms)', exact: true});
  const metadataSizeInput = page.getByRole('textbox', {name: 'Metadata Size', exact: true});
  const maxOperationsAccountInput = page.getByRole('textbox', {name: 'Max Operations / Account', exact: true});
  const threadsForItemsInput = page.getByRole('textbox', {name: 'Threads For Items', exact: true});
  const threadsForAccountInput = page.getByRole('textbox', {name: 'Threads For Account', exact: true});

  async function isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled(ldapDumpSwitch);
    await isEnabled(storeServerConfigurationSwitch);
    await isEnabled(purgeOldConfigurationsSwitch);
    await isDisabled(saveIndexSwitch);
    await isDisabled(flashMetadataInDiskSwitch);
    await isEnabled(archiveUserMetadataFolderSwitch);
  }

  async function checkInputsNotEmpty() {
    await expect.soft(latencyHighThresholdInput).not.toBeEmpty();
    await expect.soft(latencyLowThresholdInput).not.toBeEmpty();
    await expect.soft(metadataSizeInput).not.toBeEmpty();
    await expect.soft(maxOperationsAccountInput).not.toBeEmpty();
    await expect.soft(threadsForItemsInput).not.toBeEmpty();
    await expect.soft(threadsForAccountInput).not.toBeEmpty();
  }

  // The test environment's backup service has compression level 3; no test changes it.
  async function checkDefaultDropdownValues() {
    await expect.soft(compressionLevelDropdown, 'Compression Level should be 3').toHaveText('3');
  }

  return {
    dropdownContainer,
    compressionLevelDropdown,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
    checkDefaultDropdownValues,
  };
}
