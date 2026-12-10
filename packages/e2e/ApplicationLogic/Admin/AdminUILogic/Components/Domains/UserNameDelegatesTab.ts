import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class UserNameDelegatesTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[class*="_overlayContainer"]'),
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Elements = {
    StartTypingAnAccount: this.Containers.MainContainer.locator('"Start typing an Account / Group to add it to the rights"'),
    ReadWriteSection: (userName: string) => this.Containers.MainContainer.locator('[class*="_tableContainer"]').locator(`text="${userName}"`).nth(0),
    SendSection: (userName: string) => this.Containers.MainContainer.locator('[class*="_tableContainer"]').locator(`text="${userName}"`).nth(1),
  };

  User = {
    CheckedCheckBoxByName: (name: string) => this.Containers.MainContainer.locator(`div[data-testid="checkbox"]:has-text("${name}")`).locator('[data-testid="icon: CheckmarkSquare"]'),
    UncheckedCheckBoxByName: (name: string) => this.Containers.MainContainer.locator(`div[data-testid="checkbox"]:has-text("${name}")`).locator('[data-testid="icon: Square"]').first(),
  };

  Buttons = {
    AddTheAccount: this.Containers.MainContainer.locator('"ADD THE ACCOUNT / GROUP WITH SELECTED RIGHTS"'),
    CloseModal: this.Containers.MainContainer.locator('[data-testid*="CloseOutline"]'),
  };

  async selectCheckboxByName(checkboxName: string) {
    await this.User.UncheckedCheckBoxByName(checkboxName).click();
  }

  async findAccountToDelegate(name: string) {
    await this.Elements.StartTypingAnAccount.click();
    await this.Elements.StartTypingAnAccount.fill(name);
    await this.page.keyboard.press('Enter');
  }
}