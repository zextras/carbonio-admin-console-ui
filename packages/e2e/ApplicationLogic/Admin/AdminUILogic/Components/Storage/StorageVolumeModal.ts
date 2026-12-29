import {type Page} from '@playwright/test';

export function storageVolumeModal(page: Page) {
  // The wizard dialog is named "<server> | Create Storage Volume".
  const mainContainer = page.getByRole('dialog', {name: /^.+ \| Create Storage Volume$/});
  const dropdownContainer = page.getByRole('listbox');
  // Review step: each card is a region named by its header.
  const definitionContainer = mainContainer.getByRole('region', {name: 'DEFINITION', exact: true});
  const configurationContainer = mainContainer.getByRole('region', {name: 'CONFIGURATION', exact: true});

  const headerTitle = (serverName: string) =>
    mainContainer.getByRole('heading', {name: `${serverName} | Create Storage Volume`, exact: true});
  const reviewTitle = mainContainer.getByRole('heading', {name: 'Review your selections', exact: true});

  const closeButton = mainContainer.getByRole('button', {name: 'Close', exact: true});
  const cancelButton = mainContainer.getByRole('button', {name: 'CANCEL', exact: true});

  const configTab = mainContainer.getByRole('button', {name: /^Step \d+: CONFIG$/});
  const createTab = mainContainer.getByRole('button', {name: /^Step \d+: CREATE$/});

  const definitionVolumeNameInput = mainContainer.getByRole('textbox', {name: 'Volume Name', exact: true});
  const configPathInput = mainContainer.getByRole('textbox', {name: 'Path', exact: true});
  const configCompressionThresholdInput = mainContainer.getByRole('spinbutton', {name: 'Compression Threshold', exact: true});

  const definitionStorageTypeDropdown = mainContainer.getByRole('button', {name: 'Storage Type', exact: true});

  const primaryVolumeRadio = mainContainer.getByRole('radio', {name: 'Primary volume', exact: true});
  const secondaryVolumeRadio = mainContainer.getByRole('radio', {name: 'Secondary volume', exact: true});
  const indexVolumeRadio = mainContainer.getByRole('radio', {name: 'Index volume', exact: true});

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
