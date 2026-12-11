import {type Page} from '@playwright/test';

export function backupSideMenu(page: Page) {
  // Both sections have an "Advanced" entry. The Server Specifics entries are looked up in the
  // smallest block holding that section's header and its entries. The Global Server Settings
  // block contains the Server Specifics one, so its "Advanced" is the first of the two: the
  // global section comes first in the menu.
  const ServerSpecificsHeader = page.getByRole('button', {name: 'Server Specifics', exact: true});

  const ServerSection = page.locator('div')
    .filter({has: ServerSpecificsHeader})
    .filter({has: page.getByRole('button', {name: 'Configuration', exact: true})})
    .last();

  const serverConfig = page.getByRole('button', {name: 'Server Config', exact: true});
  const advanced = page.getByRole('button', {name: 'Advanced', exact: true}).first();
  const advancedConfiguration = ServerSection.getByRole('button', {name: 'Advanced', exact: true});

  const inputInput = page.getByRole('combobox', {name: 'Select a Server'});

  const serverDropdown = page.getByRole('listbox');

  async function selectServer(server: string) {
    await inputInput.fill(server);
    await serverDropdown.getByRole('option', {name: server, exact: true}).click();
  }

  return {
    serverConfig,
    advanced,
    advancedConfiguration,
    selectServer,
  };
}
