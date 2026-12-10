import { Page } from "playwright";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";
import { expect } from "@playwright/test";

export class InboundFlowAndSecurity extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Inbound Flow & Security', exact: true, level: 2}),
    ImportantInfo: this.page.locator('"IMPORTANT: Any changes made on this page will require a reboot of the MTA"'),
  };

  Buttons = {
    AddCommonlyBlockedExtensions: this.page.getByRole('button', {name: 'Add commonly blocked extensions', exact: true}),
  };

  Input = {
    AddBlockedExtension: this.page.getByPlaceholder('Add here any Blocked Extension', {exact: true}),
  };

  async isEnabled(toggleName: string) {
    await expect.soft(this.page.getByRole('switch', {name: toggleName, exact: true})).toBeChecked();
  }

  async isDisabled(toggleName: string) {
    await expect.soft(this.page.getByRole('switch', {name: toggleName, exact: true})).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled('Notify admins about blocked extensions');
    await this.isEnabled('Notify external recipients about blocked extensions');
    await this.isEnabled('Reject unlisted Sender');
    await this.isEnabled('Reject unlisted Recipient');
    await this.isEnabled('Reject Sender login mismatch or empty');
    await this.isEnabled('Hostname in greeting violates RFC');
    //await this.isEnabled("Sender's Domain");
    await this.isEnabled('Sender address must be fully qualified');
    //await this.isDisabled("Client's IP address");
    await this.isDisabled('Check Client Hostname');
    await this.isDisabled('Client should have a qualified hostname');
    await this.isDisabled('Client should have a resolving hostname');
  }
}