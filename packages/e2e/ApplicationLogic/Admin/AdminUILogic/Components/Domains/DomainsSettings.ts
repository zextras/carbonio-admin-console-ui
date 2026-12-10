import { Page, Locator, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { BaseTest } from '../../../../../TestsLogic/BaseTest';

export class DomainsSettings extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('[class*="_header_"]:has-text("Settings")'),
  };

  Inputs = {
    NotificationSender: this.page.locator('[name="carbonioNotificationFrom"]'),
    // Recipient chips have no role or name; match the recipient address that
    // the environment provisions. Not the admin address: that one is also
    // shown in the header account menu.
    SendNotificationsTo: this.page.getByText(`postmaster@${BaseTest.domain}`, {exact: true}),
  };

  Toggles = {
    MandatoryDisclaimerForAllDomains: this.page.getByRole('switch', {name: 'Mandatory disclaimer for all domains'}),
    AttachDisclaimerOnlyToOutboundEmails: this.page.getByRole('switch', {name: 'Attach disclaimer only to outbound emails'}),
    AllowSearchingUsersInformationInAllDomains: this.page.getByRole('switch', {name: `Allow searching users' information in all domains`}),
  };

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isDisabled(this.Toggles.MandatoryDisclaimerForAllDomains);
    await this.isDisabled(this.Toggles.AttachDisclaimerOnlyToOutboundEmails);
    await this.isDisabled(this.Toggles.AllowSearchingUsersInformationInAllDomains);
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.NotificationSender).not.toBeEmpty();
    await expect.soft(this.Inputs.SendNotificationsTo).toBeVisible();
  }
};
