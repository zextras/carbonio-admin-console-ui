import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class ModalWindowBase extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator(this.mainLocators.modalWindowLocator),
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  async WaitForModalHiding(timeout = 15000) {
    await this.Containers.MainContainer.waitFor({state: 'hidden', timeout});
  };
};
