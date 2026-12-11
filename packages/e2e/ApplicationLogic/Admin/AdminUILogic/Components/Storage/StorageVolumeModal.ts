import {type Page} from '@playwright/test';

export function storageVolumeModal(page: Page) {
  const mainContainer = page.locator('[class*="overlayContainer"]');
  const dropdownContainer = page.getByRole('listbox');
  const definitionContainer = page.locator('[class*="_reviewCard_"]').nth(0);
  const configurationContainer = page.locator('[class*="_reviewCard_"]').nth(1);

  const headerTitle = (serverName: string) => mainContainer.locator(`ds-text:has-text("${serverName} | Create Storage Volume")`);
  const reviewTitle = mainContainer.locator('[class*="reviewTitle"]:has-text("Review your selections")');

  const closeButton = page.getByRole('button', {name: 'Close', exact: true});
  const cancelButton = page.locator('button:has-text("Cancel")');

  const configTab = mainContainer.locator('ds-text:has-text("CONFIG")');
  const createTab = mainContainer.locator('ds-text:text-is("CREATE")');

  const definitionVolumeNameInput = mainContainer.locator('[name="volumeName"]');
  const configPathInput = mainContainer.locator('[name="path"]');
  const configCompressionThresholdInput = mainContainer.locator('[name="compressionThreshold"]');

  const definitionStorageTypeDropdown = page.getByRole('button', {name: 'Storage Type', exact: true});

  const primaryVolumeRadio = mainContainer.getByLabel('Primary Volume');
  const secondaryVolumeRadio = mainContainer.getByLabel('Secondary Volume');
  const indexVolumeRadio = mainContainer.getByLabel('Index Volume');

  const enableCompressionSwitch = page.getByRole('switch', {name: 'Enable Compression', exact: true});
  const setAsCurrentSwitch = page.getByRole('switch', {name: 'Set as current', exact: true});

  return {
    mainContainer,
    dropdownContainer,
    definitionContainer,
    configurationContainer,
    headerTitle,
    reviewTitle,
    closeButton,
    cancelButton,
    configTab,
    createTab,
    definitionVolumeNameInput,
    configPathInput,
    configCompressionThresholdInput,
    definitionStorageTypeDropdown,
    primaryVolumeRadio,
    secondaryVolumeRadio,
    indexVolumeRadio,
    enableCompressionSwitch,
    setAsCurrentSwitch,
  };
}
