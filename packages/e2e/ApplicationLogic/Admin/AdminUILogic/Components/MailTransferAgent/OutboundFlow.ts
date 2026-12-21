import {type Page, expect} from '@playwright/test';

export function outboundFlow(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const tlsSecurityLevelDropdown = page.getByRole('button', {name: 'TLS Security Level', exact: true});

  const title = page.getByRole('heading', {name: 'Outbound Flow', exact: true, level: 2});
  // The Select trigger button shows the selected value as its text.
  const tlsSecurityLevelValue = page.getByRole('button', {name: 'TLS Security Level', exact: true});
  const dropdownOption = (option: string) => dropdownContainer.getByRole('option', {name: option, exact: true});

  const myNetworkInput = page.getByRole('textbox', {name: 'My Network', exact: true});
  const myHostnameInput = page.getByRole('textbox', {name: 'My Hostname', exact: true});
  const fallbackRelayHostInput = page.getByRole('textbox', {name: 'Fallback Relay Host', exact: true});
  const relayHostInput = page.getByRole('textbox', {name: 'Relay Host', exact: true});
  const myOriginInput = page.getByRole('textbox', {name: 'My Origin', exact: true});
  const smtpHeloNameInput = page.getByRole('textbox', {name: 'SMTP HELO Name', exact: true});

  const addClientIpToHeaderSwitch = page.getByRole('switch', {name: 'Add client IP to the header', exact: true});
  const addUsernameToHeaderSwitch = page.getByRole('switch', {name: 'Add username to the header', exact: true});
  const enableAuthenticationSwitch = page.getByRole('switch', {name: 'Enable Authentication', exact: true});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});
  const cancelButton = page.getByRole('button', {name: 'Cancel', exact: true});

  const table = page.getByRole('table', {name: 'Instances', exact: true});
  const columnHeaders = table.getByRole('columnheader');

  const instancesTableHeaders = ['Server Name', 'Antispam', 'Antivirus', 'Authentication', 'DKIM'];

  async function checkDefaultToggleStates() {
    await expect.soft(addClientIpToHeaderSwitch, '"Add client IP to the header" toggle should be enabled').toBeChecked();
    await expect.soft(addUsernameToHeaderSwitch, '"Add username to the header" toggle should be disabled').not.toBeChecked();
    await expect.soft(enableAuthenticationSwitch, '"Enable Authentication" toggle should be enabled').toBeChecked();
  }

  async function checkTogglesSwitching() {
    const toggles = [
      ['AddClientIPToHeader', addClientIpToHeaderSwitch],
      ['AddUsernameToHeader', addUsernameToHeaderSwitch],
      ['EnableAuthentication', enableAuthenticationSwitch],
    ] as const;
    for (const [name, toggle] of toggles) {
      const wasChecked = await toggle.isChecked();
      await toggle.click();
      await expect.soft(toggle, `"${name}" toggle should change to the opposite state`).toBeChecked({checked: !wasChecked});
    }
  }

  return {
    dropdownContainer,
    tlsSecurityLevelDropdown,
    title,
    tlsSecurityLevelValue,
    dropdownOption,
    myNetworkInput,
    myHostnameInput,
    fallbackRelayHostInput,
    relayHostInput,
    myOriginInput,
    smtpHeloNameInput,
    saveButton,
    cancelButton,
    table,
    columnHeaders,
    instancesTableHeaders,
    checkDefaultToggleStates,
    checkTogglesSwitching,
  };
}
