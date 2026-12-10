import {Page} from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class BackupServersList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('"Servers List"').nth(3),
  };

  Containers  = {
    ServersListTable: this.page.locator('table'),
  };
}