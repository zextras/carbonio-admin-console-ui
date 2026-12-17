import {type Page} from '@playwright/test';

export function mailTransferAgentSideMenu(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const entry = (section: string, name: string) =>
    page.getByRole('group', {name: section, exact: true}).getByRole('button', {name, exact: true});
  const mtaEntry = (name: string) => entry('Mail Transfer Agent (MTA)', name);
  const inboundFlowAndSecurity = mtaEntry('Inbound Flow & Security');
  const postscreenTuning = mtaEntry('Postscreen Tuning');
  const outboundFlow = mtaEntry('Outbound Flow');
  const antivirusAndAntispam = mtaEntry('Antivirus & Antispam');
  const advanced = mtaEntry('Advanced');
  const queue = mtaEntry('Queue');
  const general = entry('Single Server', 'General');

  const inputInput = page.getByRole('combobox', {name: 'Select a Server', exact: true});

  const serverInDropdown = dropdownContainer.getByRole('option');

  async function selectServer(): Promise<void> {
    await inputInput.click();
    // The tests only need any server; the test environment has one MTA server.
    await serverInDropdown.click();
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
