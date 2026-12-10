import { Page, Locator, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class AdvancedMTA extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Advanced', exact: true, level: 2}),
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
    MaxAntivirusThreads: this.page.getByRole('textbox', {name: 'Max antivirus threads (value)', exact: true}),
    LMTPThreads: this.page.getByRole('textbox', {name: 'LMTP threads (Value)', exact: true}),
    MILTERThreads: this.page.getByRole('textbox', {name: 'MILTER threads (value)', exact: true}),
    RejectConcurrentMILTERConnections: this.page.getByRole('textbox', {name: 'Reject concurrent MILTER connections above (value)', exact: true}),
    SmtpdSenderLoginMaps: this.page.getByRole('textbox', {name: 'Smtpd sender login maps', exact: true}),
    MaxSizeForMailMessages: this.page.getByRole('textbox', {name: 'Max size for mail messages (MB)', exact: true}),
  };

  RadioButtons = {
    NoSizeLimit: this.page.getByRole('radio', {name: 'No size limit for mail messages', exact: true}),
    CustomMaxSize: this.page.getByRole('radio', {name: 'Custom max size mail messages (MB)', exact: true}),
  };

  async checkDefaultInputValues() {
    await expect(this.Inputs.MaxAntivirusThreads).not.toBeEmpty();
    await expect(this.Inputs.LMTPThreads).not.toBeEmpty();
    await expect(this.Inputs.MILTERThreads).not.toBeEmpty();
    await expect(this.Inputs.RejectConcurrentMILTERConnections).not.toBeEmpty();
    await expect(this.Inputs.SmtpdSenderLoginMaps).not.toBeEmpty();
    await expect(this.Inputs.MaxSizeForMailMessages).not.toBeEmpty();
  }
}