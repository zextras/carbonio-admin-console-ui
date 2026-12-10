import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DomainsListTable: this.page.locator('table'),
  };

  Elements = {
    SearchInput: this.page.locator(`"I'm looking for this domain…"`),
  };
};
