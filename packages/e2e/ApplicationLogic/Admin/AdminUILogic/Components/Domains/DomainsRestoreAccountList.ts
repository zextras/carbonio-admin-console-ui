import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsRestoreAccountList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
    TableContainer: this.page.locator('[class*="Table__TableContainer"]'),
  };

  Buttons = {
    Next: this.page.locator('"NEXT"'),
    ShowDomains: this.page.locator('[data-testid*="ArrowIosDownward"]'),
    RestoreAccount: this.page.locator('button:has-text("Restore Account")'),
  };

  Elements = {
    FilterAccountList: this.page.locator('[name="Filter Account List"]'),
    AccountRow: (username: string) => this.Containers.TableContainer.locator(`div:has-text("${username}")`).first(),
    ConfigEmailAddress: this.page.locator('[name="Email address"]'),
    DomainInDropdown: this.Containers.DropdownContainer.locator('[data-testid="dropdown-popper-list"]'),
  };

  async SelectDeletedAccount(name: string) {
    await this.page.waitForTimeout(1000);
    await this.Elements.FilterAccountList.click();
    await this.Elements.FilterAccountList.fill(name);
    await this.Elements.AccountRow(name).click();
  };

  async SelectEmailAddressAndDomain(emailAddress: string, domain: string) {
    await this.Elements.ConfigEmailAddress.click();
    await this.Elements.ConfigEmailAddress.fill(emailAddress);
    await this.Buttons.ShowDomains.click();
    await this.Containers.DropdownContainer.locator(`"${domain}"`).click();
  };
};
