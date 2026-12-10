import {BasePage} from '../../../BasePage';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[data-testid="login-container"]'),
    FormContainer: this.page.locator('[data-testid="form-container"]'),
  };

  TextBox = {
    Login: this.page.locator('[name="Username"]'),
    Password: this.page.locator('[name="Password"]'),
  };

  Buttons = {
    Login: this.page.locator('button:has-text("Login")'),
  };

  async Login(login, password) {
    await this.TextBox.Password.fill(password);
    await this.TextBox.Login.fill(login);
    await this.Buttons.Login.click({timeout: 3000});
  };
};
