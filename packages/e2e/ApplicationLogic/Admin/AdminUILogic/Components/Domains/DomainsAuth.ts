import { Locator, Page, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsAuth extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('"Authentication"').nth(2),
  };

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Dropdowns = {
    AuthMethod: this.page.getByRole('button', {name: 'Your Auth Method is', exact: true}),
  };

  Inputs = {
    Url: this.page.getByRole('textbox', {name: 'URL', exact: true}),
    Filter: this.page.getByRole('textbox', {name: 'Filter', exact: true}),
    BasicSearch: this.page.getByRole('textbox', {name: 'Basic Search', exact: true}),
    SearchBindUser: this.page.getByRole('textbox', {name: 'Search Bind User', exact: true}),
    SearchBindPassword: this.page.getByRole('textbox', {name: 'Search Bind Password', exact: true}),
    UserName: this.page.getByRole('textbox', {name: 'User Name', exact: true}),
    Password: this.page.getByRole('textbox', {name: 'Password', exact: true}),
    EndpointPasswordChange: this.page.getByRole('textbox', {name: 'Endpoint to be used for password change', exact: true}),
  };

  Buttons = {
    LoginAndVerify: this.page.getByRole('button', {name: 'LOGIN AND VERIFY', exact: true}),
  };

  Toggles = {
    ShowForgotPasswordLink: this.page.getByRole('switch', {name: 'Show "Forget Password" link in the login page'}),
    EnableSecureConnection: this.page.getByRole('switch', {name: 'Enable Secure Connection (StartTLS/SSL)'}),
  };
  
  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isDisabled(this.Toggles.ShowForgotPasswordLink);
    await this.isDisabled(this.Toggles.EnableSecureConnection);
  }

  async checkInputsVisibility() {
    await expect(this.Inputs.Url).toBeVisible();
    await expect(this.Inputs.Filter).toBeVisible();
    await expect(this.Inputs.BasicSearch).toBeVisible();
    await expect(this.Inputs.SearchBindUser).toBeVisible();
    await expect(this.Inputs.SearchBindPassword).toBeVisible();
    await expect(this.Inputs.UserName).toBeVisible();
    await expect(this.Inputs.Password).toBeVisible();
    await expect(this.Inputs.EndpointPasswordChange).toBeVisible();
  }
} 