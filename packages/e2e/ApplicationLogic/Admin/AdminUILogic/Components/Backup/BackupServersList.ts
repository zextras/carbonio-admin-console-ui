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
    // The table has no name, and the Dashboard's notifications table can still be on the page
    // while Backup opens, so it is picked by a column only it has.
    ServersListTable: this.page.getByRole('table').filter({has: this.page.getByRole('columnheader', {name: 'Backup at Startup', exact: true})}),
  };
}