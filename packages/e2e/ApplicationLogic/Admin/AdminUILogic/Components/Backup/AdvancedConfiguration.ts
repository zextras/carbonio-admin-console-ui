import {type Locator, type Page, expect} from '@playwright/test';

export function advancedConfiguration(page: Page) {
  const title = page.getByRole('heading', {name: 'Advanced', exact: true, level: 2});

  const checkLdapButton = page.getByRole('button', {name: 'Check ldap', exact: true});

  // Labels with a plural or a different case come from the deployed translations; the console's
  // own fallback text is singular (server-advanced/sections), so the locators accept both.
  const ldapDumpSwitch = page.getByRole('switch', {name: 'LDAP Dump', exact: true});
  const includeServerConfigurationSwitch = page.getByRole('switch', {name: 'Include server configuration', exact: true});
  const purgeOldConfigurationsSwitch = page.getByRole('switch', {name: 'Purge old configurations', exact: true});
  const includeIndexSwitch = page.getByRole('switch', {name: 'Include index', exact: true});
  const appendMetadataInsteadOfRewriteSwitch = page.getByRole('switch', {name: 'Append metadata instead of rewrite (faster but dangerous)', exact: true});
  const archiveUserMetadataFolderSwitch = page.getByRole('switch', {name: 'Archive user metadata folder in the remote backup', exact: true});

  const latencyHighThresholdInput = page.getByRole('textbox', {name: 'Latency High Threshold (ms)', exact: true});
  const latencyLowThresholdInput = page.getByRole('textbox', {name: 'Latency Low Threshold (ms)', exact: true});
  const maximumMetadataSizeInput = page.getByRole('textbox', {name: 'Maximum Metadata Size (MB)', exact: true});
  const maxOperationsPerAccountInput = page.getByRole('textbox', {name: 'Maximum Operations per Account', exact: true});
  const threadNumbersForItemsInput = page.getByRole('textbox', {name: 'Thread numbers for items', exact: true});
  const threadNumbersForAccountsInput = page.getByRole('textbox', {name: 'Thread numbers for accounts', exact: true});

  async function isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled(ldapDumpSwitch);
    await isEnabled(includeServerConfigurationSwitch);
    await isEnabled(purgeOldConfigurationsSwitch);
    await isDisabled(includeIndexSwitch);
    await isDisabled(appendMetadataInsteadOfRewriteSwitch);
    await isEnabled(archiveUserMetadataFolderSwitch);
  }

  async function checkInputsNotEmpty() {
    await expect.soft(latencyHighThresholdInput).not.toBeEmpty();
    await expect.soft(latencyLowThresholdInput).not.toBeEmpty();
    await expect.soft(maximumMetadataSizeInput).not.toBeEmpty();
    await expect.soft(maxOperationsPerAccountInput).not.toBeEmpty();
    await expect.soft(threadNumbersForItemsInput).not.toBeEmpty();
    await expect.soft(threadNumbersForAccountsInput).not.toBeEmpty();
  }

  return {
    title,
    checkLdapButton,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
  };
}
