import {expect, type Locator, type Page} from '@playwright/test';

export function domainsSettings(page: Page, domain: string) {
  const title = page.getByRole('heading', {name: 'Settings', exact: true});

  const notificationSenderInput = page.getByRole('textbox', {name: 'Notification Sender', exact: true});
  // Recipient chips have no role or name; match the recipient address that
  // the environment provisions. Not the admin address: that one is also
  // shown in the header account menu.
  const sendNotificationsToInput = page.getByText(`postmaster@${domain}`, {exact: true});

  const mandatoryDisclaimerForAllDomainsSwitch = page.getByRole('switch', {name: 'Mandatory disclaimer for all domains', exact: true});
  const attachDisclaimerOnlyToOutboundEmailsSwitch = page.getByRole('switch', {
      name: 'Attach disclaimer only to outbound emails',
      exact: true,
    });
  const allowSearchingUsersInformationInAllDomainsSwitch = page.getByRole('switch', {
      name: `Allow searching users' information in all domains`,
      exact: true,
    });

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isDisabled(mandatoryDisclaimerForAllDomainsSwitch);
    await isDisabled(attachDisclaimerOnlyToOutboundEmailsSwitch);
    await isDisabled(allowSearchingUsersInformationInAllDomainsSwitch);
  }

  async function checkInputsNotEmpty() {
    await expect.soft(notificationSenderInput).not.toBeEmpty();
    await expect.soft(sendNotificationsToInput).toBeVisible();
  }

  return {
    title,
    checkDefaultToggleStates,
    checkInputsNotEmpty,
  };
}
