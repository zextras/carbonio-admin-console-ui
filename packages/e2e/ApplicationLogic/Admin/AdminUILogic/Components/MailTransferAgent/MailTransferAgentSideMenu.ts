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

  // serverName: an MTA server, e.g. baseAdminApi(...).getMtaServerName().
  async function selectServer(serverName: string): Promise<void> {
    await inputInput.click();
    await dropdownContainer.getByRole('option', {name: serverName, exact: true}).click();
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
