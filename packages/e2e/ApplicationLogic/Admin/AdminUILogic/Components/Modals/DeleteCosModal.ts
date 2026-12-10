import { Page } from 'playwright';
import {ModalWindowBase} from '../Modals/ModalWindowBase';

export class DeleteCosModal extends ModalWindowBase {
  constructor(page: Page) {
    super(page);
  };

  Buttons = {
    Confirm: this.Containers.MainContainer.locator('"Yes, Delete"'),
  };
};
