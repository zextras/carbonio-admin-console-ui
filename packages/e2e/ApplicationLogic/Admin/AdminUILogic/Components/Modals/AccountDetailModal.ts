import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class AccountDetailModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[class*="ModalSubOverlayContainer"]'),
  };

  TextBoxes = {
    AccountQuotaInput: this.Containers.MainContainer.locator('"Account Quota (MB)"'),
  };

  Buttons = {
    Save: this.Containers.MainContainer.locator('"Save"'),
    Refresh: this.Containers.MainContainer.locator('[data-testid*="RefreshOutline"]'),
  };
};
