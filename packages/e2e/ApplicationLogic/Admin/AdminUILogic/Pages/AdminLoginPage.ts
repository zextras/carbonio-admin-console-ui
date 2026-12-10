import {Page} from '@playwright/test';
import {BasePage} from '../../../BasePage';

export class AdminLoginPage extends BasePage {
  constructor(page: Page) {
    super(page);
  };

  TextBox = {
    Login: this.page.locator('input[type="text"]'),
    Password: this.page.locator('input[type="Password"]'),
  };

  Buttons = {
    Login: this.page.locator('button ds-text:text-is("Login")'),
  };

  async Login(login: string, password: string) {
    await this.TextBox.Password.fill(password);
    await this.TextBox.Login.fill(login);
    await this.Buttons.Login.click({timeout: 3000});
  };
}