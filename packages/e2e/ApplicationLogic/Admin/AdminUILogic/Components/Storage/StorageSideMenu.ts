import {type Page} from '@playwright/test';

export function storageSideMenu(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const globalServersHeader = page.locator('"Global Servers"');
  const serversListItem = page.locator('[class*="listItem"]:has-text("Servers List")');
  const s3ConnectorsItem = page.locator('"S3 connectors"').nth(1);
  const serverDetailsHeader = page.locator('"Server Details"');
  const dataVolumesItem = page.locator('[class*="listItem"]').locator('"Data Volumes"');
  const hsmSettingsItem = page.locator('[class*="listItem"]').locator('"HSM Settings"');

  const selectAServerInput = page.getByRole('combobox', {name: 'Select a Server'});

  const showServersButton = page.getByRole('button', {name: 'Toggle suggestions'});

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
