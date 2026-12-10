import {Page} from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class ConnectNewS3Modal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[class*="_overlayContainer"]'),
  };
};
