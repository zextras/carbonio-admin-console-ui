import {type Page} from '@playwright/test';

export function mailTransferAgentSideMenu(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const inboundFlowAndSecurity = page.locator('"Inbound Flow & Security"').first();
  const postscreenTuning = page.locator('"Postscreen Tuning"').first();
  const outboundFlow = page.locator('"Outbound Flow"').first();
  const antivirusAndAntispam = page.locator('"Antivirus & Antispam"');
  const advanced = page.locator('"Advanced"');
  const queue = page.locator('"Queue"').nth(0);
  const general = page.locator('"General"').nth(0);

  const inputInput = page.getByRole('combobox', {name: 'Select a Server'});

  const serverInDropdown = dropdownContainer.getByRole('option');

  async function selectServer(): Promise<void> {
    await inputInput.click();
    // The tests only need any server: pick the first suggestion.
    await serverInDropdown.first().click();
  }

  return {
    dropdownContainer,
    inboundFlowAndSecurity,
    postscreenTuning,
    outboundFlow,
    antivirusAndAntispam,
    advanced,
    queue,
    general,
    inputInput,
    selectServer,
  };
}
