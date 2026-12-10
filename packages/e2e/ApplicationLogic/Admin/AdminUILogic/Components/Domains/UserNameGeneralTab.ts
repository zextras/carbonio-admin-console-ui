import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class UserNameGeneralTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[class*="overlayContainer"]'),
  };

  Elements = {
    Password: this.Containers.MainContainer.locator('[name="password"]'),
    ReapeatPassword: this.Containers.MainContainer.locator('[name="repeatPassword"]'),
    LanguageDropdown: this.page.getByRole('button', {name: 'Language', exact: true}),
  };

  async EnterPassword(password: string) {
    await this.Elements.Password.click();
    await this.Elements.Password.fill(password);
    await this.Elements.ReapeatPassword.click();
    await this.Elements.ReapeatPassword.fill(password);
  }

  DropdownsFields = {
    AccountStatus: {
      Active: this.page.locator('"Active"').nth(1),
      Closed: this.page.locator('"Closed (Soft-deleted)"'),
    },
    Language: {
      English: this.page.locator('"English - English"'),
      German: this.page.locator('"German - Deutsch"'),
    },
  }
}
