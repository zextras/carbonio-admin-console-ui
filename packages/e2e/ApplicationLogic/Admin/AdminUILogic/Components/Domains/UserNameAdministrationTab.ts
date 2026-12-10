import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class UserNameAdministrationTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[class*="overlayContainer"]'),
    DropdownContainer: this.page.getByRole('listbox'),
    AdminRightsTable: this.page.getByRole('table').filter({has: this.page.getByRole('columnheader', {name: /^Rights\s+\(Access Control Lists\)$/})}),
  };

  Elements = {
    Domain: this.page.getByRole('combobox', {name: 'Domain', exact: true}),
    RightsAccessControlLists: this.page.getByRole('button', {name: /^Rights\s+\(Access Control Lists\)$/}),
    DelegatedAdmin: this.Containers.DropdownContainer.getByRole('option', {name: 'Delegated Admin', exact: true}),
    SearchInput: this.Containers.MainContainer.locator(`"I'm looking for this account…"`),
    DelegatedAdminTableCell: (cellText: string) => this.Containers.AdminRightsTable.getByRole('cell').filter({hasText: cellText}),
  };

  ToggleButtons = {
    Enabled: (toggleName: string) => this.page.getByRole('switch', {name: toggleName, exact: true, checked: true}),
    Disabled: (toggleName: string) => this.page.getByRole('switch', {name: toggleName, exact: true, checked: false}),
  };

  Buttons = {
    Delete: this.page.getByRole('button', {name: 'Delete', exact: true}),
    LoginAsUser: this.page.getByRole('button', {name: 'LOGIN AS USER', exact: true}),
    RemoveAll: this.page.getByRole('button', {name: 'REMOVE ALL', exact: true}),
    Add: this.page.getByRole('button', {name: 'Add', exact: true}),
  };
  async SelectDomain(domain: string) {
    await this.Elements.Domain.fill(domain);
    await this.Containers.DropdownContainer.getByRole('option', {name: domain, exact: true}).click();
  };

  // dropdown needs time to load content after domain is selected, on the moment of writing threre is no 
  // way to detects it is enabled, so DoAnActionIfElementIsHidden method is used
  async SelectRole(role: string) {
    await this.DoAnActionIfElementIsHidden(this.Containers.DropdownContainer.getByRole('option', {name: role, exact: true}), async () => {await this.Elements.RightsAccessControlLists.click();})
    await this.Containers.DropdownContainer.getByRole('option', {name: role, exact: true}).click();
  };
};
