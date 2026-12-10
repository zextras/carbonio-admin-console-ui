import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsServices extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('ds-text', { hasText: 'Services' }).nth(2),
    LdapStatus: this.page.locator('xpath=//*[contains(., "ldap-address-book is")]').first(),
    ServiceDescription: this.page.getByText('Exposed address book folders are reachable'),
    PortInfo: this.page.getByText('Listening on port 8636'),
  };

  Buttons = {
    StopService: this.page.locator('button', { hasText: 'STOP SERVICE' }),
    //StartService: this.page.locator('button', { hasText: 'START SERVICE' }),
  };

  async checkServiceIsRunning() {
    await expect.soft(this.Elements.LdapStatus).toContainText('Running');
    await expect.soft(this.Buttons.StopService).toBeVisible();
  }
}