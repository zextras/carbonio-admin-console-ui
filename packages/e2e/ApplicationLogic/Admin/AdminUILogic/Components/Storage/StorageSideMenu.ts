import {type Page} from '@playwright/test';

export function storageSideMenu(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  // Each section header is a button; its entries are buttons in a group named like the header.
  const entry = (section: string, name: string) =>
    page.getByRole('group', {name: section, exact: true}).getByRole('button', {name, exact: true});
  const globalServersHeader = page.getByRole('button', {name: 'Global Servers', exact: true});
  const serversListItem = entry('Global Servers', 'Servers List');
  const s3ConnectorsItem = entry('Global Servers', 'S3 connectors');
  const serverDetailsHeader = page.getByRole('button', {name: 'Server Details', exact: true});
  const dataVolumesItem = entry('Server Details', 'Data Volumes');
  const hsmSettingsItem = entry('Server Details', 'HSM Settings');

  const selectAServerInput = page.getByRole('combobox', {name: 'Select a Server', exact: true});

  const showServersButton = page.getByRole('button', {name: 'Toggle suggestions', exact: true});

  async function selectServer(server: string) {
    await selectAServerInput.fill(server);
    await dropdownContainer.getByRole('option', {name: server, exact: true}).click();
  }

  return {
    dropdownContainer,
    globalServersHeader,
    serversListItem,
    s3ConnectorsItem,
    serverDetailsHeader,
    dataVolumesItem,
    hsmSettingsItem,
    selectAServerInput,
    showServersButton,
    selectServer,
  };
}
