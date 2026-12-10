import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsDeleteAccountModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    MainContainer: this.page.locator('[data-testid="modal"]'),
  };

  Buttons = {
    Delete: this.Containers.MainContainer.locator('"Delete it"'),
  };
};
