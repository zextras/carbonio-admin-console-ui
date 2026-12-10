import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DelegatedDomainAdmins extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    TableContainer: this.page.locator('table'),
  };

  Buttons = {
    InitDomain: this.page.locator('button:has-text("INIT DOMAIN")'),
  };

  Elements = {
    AccountRow: (accountName: string) => this.Containers.TableContainer.locator(`ds-text:has-text("${accountName}")`),
  };
}