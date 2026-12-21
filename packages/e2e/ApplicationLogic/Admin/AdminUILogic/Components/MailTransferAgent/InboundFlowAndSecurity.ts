import {type Page, expect} from '@playwright/test';

export function inboundFlowAndSecurity(page: Page) {
  const title = page.getByRole('heading', {name: 'Inbound Flow & Security', exact: true, level: 2});
  const importantInfo = page.getByText('IMPORTANT: Any changes made on this page will require a reboot of the MTA', {exact: true});

  const addCommonlyBlockedExtensionsButton = page.getByRole('button', {name: 'Add commonly blocked extensions', exact: true});

  const addBlockedExtensionInput = page.getByRole('textbox', {name: 'Add here any Blocked Extension', exact: true});

  async function isEnabled(toggleName: string) {
    await expect.soft(page.getByRole('switch', {name: toggleName, exact: true})).toBeChecked();
  }

  async function isDisabled(toggleName: string) {
    await expect.soft(page.getByRole('switch', {name: toggleName, exact: true})).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isEnabled('Notify admins about blocked extensions');
    await isEnabled('Notify external recipients about blocked extensions');
    await isEnabled('Reject unlisted Sender');
    await isEnabled('Reject unlisted Recipient');
    await isEnabled('Reject Sender login mismatch or empty');
    await isEnabled('Hostname in greeting violates RFC');
    //await this.isEnabled("Sender's Domain");
    await isEnabled('Sender address must be fully qualified');
    //await this.isDisabled("Client's IP address");
    await isDisabled('Check Client Hostname');
    await isDisabled('Client should have a qualified hostname');
    await isDisabled('Client should have a resolving hostname');
  }

  return {
    title,
    importantInfo,
    addCommonlyBlockedExtensionsButton,
    addBlockedExtensionInput,
    checkDefaultToggleStates,
  };
}
