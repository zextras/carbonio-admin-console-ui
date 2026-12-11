import { Locator, Page } from "playwright";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";

// The account panel loads the account with two GetAccountRequests (with and without the COS
// values applied).
const ACCOUNT_PANEL_REQUESTS = 2;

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
    await this.OpenAccountPanel(this.Elements.AccountRow(name));
  }
  async ChooseAccountNamePartial(partialName: string) {
    await this.Elements.SearchInput.click();
    await this.Elements.SearchInput.fill(partialName);
    await this.OpenAccountPanel(this.Elements.AccountRowPartial(partialName));
  }

  // The panel shows its tabs before the account is loaded, and the loaded values then replace
  // whatever was read or typed meanwhile: a switch reads "off", typed text is lost. Under load
  // that happens within a test's first clicks, so wait for the account first.
  private async OpenAccountPanel(row: Locator) {
    let responses = 0;
    const loaded = this.page.waitForResponse(
      (response) => response.url().endsWith('/GetAccountRequest') && ++responses === ACCOUNT_PANEL_REQUESTS,
    );
    await row.click();
    await loaded;
  }
}
