import {type Locator, type Page, expect} from '@playwright/test';

export function general(page: Page) {
  const title = page.getByRole('heading', {name: /^General - /, level: 2});

  const dropdownContainer = page.getByRole('listbox');

  const logLevelAmavisDropdown = page.getByRole('button', {name: 'Log level for Amavis', exact: true});
  const sasLogLevelAmavisDropdown = page.getByRole('button', {name: 'SAS Log level for Amavis', exact: true});
  const smtpClientLoggingDropdown = page.getByRole('button', {name: 'SMTP client logging of TLS Activity', exact: true});
  const lmtpClientLoggingDropdown = page.getByRole('button', {name: 'LMTP client logging of TLS activity', exact: true});

  const relayHostInput = page.getByRole('textbox', {name: 'Relay Host', exact: true});
  const fallbackRelayHostInput = page.getByRole('textbox', {name: 'Fallback Relay Host', exact: true});

  const authenticationEnableAuthenticationSwitch = page.getByRole('switch', {name: 'Enable Authentication', exact: true});
  const antispamAntivirusCheckOutboundMessagesSwitch = page.getByRole('switch', {name: 'Also check outbound messages', exact: true});
  const antispamAntivirusVerifyDkimValiditySwitch = page.getByRole('switch', {name: 'Verify DKIM validity', exact: true});
  const antispamAntivirusDisableVirusCheckSwitch = page.getByRole('switch', {name: 'Disable Virus Check', exact: true});

  async function isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled(authenticationEnableAuthenticationSwitch);
    await isDisabled(antispamAntivirusCheckOutboundMessagesSwitch);
    await isEnabled(antispamAntivirusVerifyDkimValiditySwitch);
    await isDisabled(antispamAntivirusDisableVirusCheckSwitch);
  }

  return {
    title,
    dropdownContainer,
    logLevelAmavisDropdown,
    sasLogLevelAmavisDropdown,
    smtpClientLoggingDropdown,
    lmtpClientLoggingDropdown,
    relayHostInput,
    fallbackRelayHostInput,
    checkDefaultToggleStates,
  };
}
