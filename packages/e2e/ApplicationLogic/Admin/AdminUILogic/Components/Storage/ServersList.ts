import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class ServersList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    TableContainer: this.page.locator('[class*="_tableContainer_"]'),
  };

  Elements = {
    SearchField: this.page.locator('[name="Search for a Server"]'),
  };
};
