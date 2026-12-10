import {Page} from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class s3Connectors extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    TableContainer: this.page.locator('[class*="_tableContainer_"]'),
  };

  Elements = {
    Input: this.page.locator('[name="Filter S3 List"]'),
  };

  Buttons = {
    Create: this.page.locator('"CREATE A NEW S3"'),
  };
};
