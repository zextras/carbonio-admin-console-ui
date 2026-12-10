import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class ModalWindowBase extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator(this.mainLocators.modalWindowLocator),
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };
};
