import {Page} from '@playwright/test';
import {ModalWindowBase} from '../Modals/ModalWindowBase';


export class ResetModal extends ModalWindowBase {
  constructor(page: Page) {
    super(page);
  };

  Buttons = {
    Cancel: this.Containers.MainContainer.locator('"CANCEL"'),
    Yes: this.Containers.MainContainer.locator('"YES"'),
  };
};
