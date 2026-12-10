import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class CreateAccountWizardModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Elements = {
    SurnameInput: this.page.getByRole('textbox', {name: 'Surname', exact: true}),
    NameInput: this.page.getByRole('textbox', {name: 'Name', exact: true}),
    DisplayNameInput: this.page.getByRole('textbox', {name: 'Display Name (Auto-fill)', exact: true}),
    PasswordInput: this.page.getByRole('textbox', {name: 'Password', exact: true}),
    RepeatPasswordInput: this.page.getByRole('textbox', {name: 'Repeat Password', exact: true}),
    ErrorMessage: this.page.locator('"Auto fill user is disabled"'),  };

  Buttons = {
    CreateWithTheseData: this.page.getByRole('button', {name: 'CREATE WITH THESE DATA', exact: true}),
    Close: this.page.getByRole('button', {name: 'CLOSE', exact: true}),
  };
};
