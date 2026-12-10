import { Page } from 'playwright';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class Home extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('"Carbonio Admin"'),
  }
};
