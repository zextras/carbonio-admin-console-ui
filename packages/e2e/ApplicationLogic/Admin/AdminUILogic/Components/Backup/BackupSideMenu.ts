import {type Page} from '@playwright/test';

export function backupSideMenu(page: Page) {
  // Both sections have an "Advanced" entry; each section's entries are in a group named like its header.
  const globalSection = page.getByRole('group', {name: 'Global Server Settings', exact: true});
  const serverSection = page.getByRole('group', {name: 'Server Specifics', exact: true});

  const serverConfig = globalSection.getByRole('button', {name: 'Server Config', exact: true});
  const advanced = globalSection.getByRole('button', {name: 'Advanced', exact: true});
  const advancedConfiguration = serverSection.getByRole('button', {name: 'Advanced', exact: true});

  const inputInput = page.getByRole('combobox', {name: 'Select a Server', exact: true});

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
