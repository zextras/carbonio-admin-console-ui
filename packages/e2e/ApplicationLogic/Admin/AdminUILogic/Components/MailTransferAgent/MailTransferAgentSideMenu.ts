import { Page } from 'playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class MailTransferAgentSideMenu extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  SideMenu = {
    InboundFlowAndSecurity: this.page.locator('"Inbound Flow & Security"').first(),
    PostscreenTuning: this.page.locator('"Postscreen Tuning"').first(),
    OutboundFlow: this.page.locator('"Outbound Flow"').first(),
    AntivirusAndAntispam: this.page.locator('"Antivirus & Antispam"'),
    Advanced: this.page.locator('"Advanced"'),
    Queue: this.page.locator('"Queue"').nth(0),
    General: this.page.locator('"General"').nth(0),
  };

  Textboxes = {
    Input: this.page.getByRole('combobox', {name: 'Select a Server'}),
  };

  Elements = {
    ServerInDropdown: this.Containers.DropdownContainer.getByRole('option'),
  };

  async SelectServer(): Promise<void> {
    await this.Textboxes.Input.click();
    // The tests only need any server: pick the first suggestion.
    await this.Elements.ServerInDropdown.first().click();
  };
}