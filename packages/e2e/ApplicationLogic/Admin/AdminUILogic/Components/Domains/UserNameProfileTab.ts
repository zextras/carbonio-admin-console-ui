import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class UserNameProfileTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Elements = {
    Phone: this.page.locator('[name="telephoneNumber"]'),
    Mobile: this.page.locator('[name="mobile"]'),
    Company: this.page.locator('[name="company"]'),
    JobTitle: this.page.locator('[name="title"]'),
    Country: this.page.locator('[name="co"]'),
    City: this.page.locator('[name="l"]'),
    Address: this.page.locator('[name="street"]'),
  };
};