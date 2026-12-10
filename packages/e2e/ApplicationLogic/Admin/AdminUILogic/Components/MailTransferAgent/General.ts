import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { expect, Locator } from '@playwright/test';

export class General extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: /^General - /, level: 2}),
  };

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Dropdowns = {
    LogLevelAmavis: this.page.getByRole('button', {name: 'Log level for Amavis', exact: true}),
    SASLogLevelAmavis: this.page.getByRole('button', {name: 'SAS Log level for Amavis', exact: true}),
    SMTPClientLogging: this.page.getByRole('button', {name: 'SMTP client logging of TLS Activity', exact: true}),
    LMTPClientLogging: this.page.getByRole('button', {name: 'LMTP client logging of TLS activity', exact: true}),
  };

  Inputs = {
    RelayHost: this.page.getByRole('textbox', {name: 'Relay Host', exact: true}),
    FallbackRelayHost: this.page.getByRole('textbox', {name: 'Fallback Relay Host', exact: true}),
  };

  Toggles = {
    Authentication: {
      EnableAuthentication: this.page.getByRole('switch', {name: 'Enable Authentication', exact: true}),
    },
    AntispamAntivirus: {
      CheckOutboundMessages: this.page.getByRole('switch', {name: 'Also check outbound messages', exact: true}),
      VerifyDKIMValidity: this.page.getByRole('switch', {name: 'Verify DKIM validity', exact: true}),
      DisableVirusCheck: this.page.getByRole('switch', {name: 'Disable Virus Check', exact: true}),
    },
  };

  async isEnabled(toggle: Locator) {
    await expect.soft(toggle).toBeChecked();
  }

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isEnabled(this.Toggles.Authentication.EnableAuthentication);
    await this.isDisabled(this.Toggles.AntispamAntivirus.CheckOutboundMessages);
    await this.isEnabled(this.Toggles.AntispamAntivirus.VerifyDKIMValidity);
    await this.isDisabled(this.Toggles.AntispamAntivirus.DisableVirusCheck);
  }
}