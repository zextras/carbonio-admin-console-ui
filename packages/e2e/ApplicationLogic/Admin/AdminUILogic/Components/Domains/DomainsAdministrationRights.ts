import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsAdministrationRights extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    AdministrationTable: this.page.locator('table'),
  };

  Elements = {
    Account: this.Containers.AdministrationTable.locator('tbody tr'),
  };
};
