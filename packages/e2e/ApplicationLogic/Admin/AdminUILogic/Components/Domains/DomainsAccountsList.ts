import { Page } from "playwright";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";

export class DomainsAccountsList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    TableContainer: this.page.getByRole('table', {name: 'Accounts'}),
  };

  Buttons = {
    CreateAccount: this.page.getByRole('button', {name: 'Add account'}),
    GoToLastPage: this.page.getByRole('button', {name: 'Last page'}),
  };

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Accounts', exact: true}),
    SearchInput: this.page.getByRole('searchbox', {name: `I'm looking for this account…`}),
    AccountRow: (username: string) => this.Containers.TableContainer.getByRole('row').filter({hasText: username}),
    AccountRowPartial: (partialName: string) => this.Containers.TableContainer.getByRole('row').filter({hasText: partialName}),
    AccountNameCell: (email: string) => this.Containers.TableContainer.getByRole('cell').filter({has: this.page.getByRole('button', {name: `Edit name for ${email}`})}),
    AccountRole: (role: string) => this.Containers.TableContainer.getByRole('cell').filter({hasText: role}),
    AccountStatus: (status: string) => this.Containers.TableContainer.getByRole('cell', {name: status, exact: true}),
  };
  async ChooseAccountName(name: string) {
    await this.Elements.SearchInput.click();
    await this.Elements.SearchInput.fill(name);
    await this.Elements.AccountRow(name).click();
  }
  async ChooseAccountNamePartial(partialName: string) {
    await this.Elements.SearchInput.click();
    await this.Elements.SearchInput.fill(partialName);
    await this.Elements.AccountRowPartial(partialName).click();
  }
}
