import { Page } from "playwright";
import { expect } from "@playwright/test";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";

export class OutboundFlow extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Dropdowns = {
    TLSSecurityLevel: this.page.getByRole('button', {name: 'TLS Security Level', exact: true}),
  };

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Outbound Flow', exact: true, level: 2}),
    // The Select trigger button shows the selected value as its text.
    TLSSecurityLevelValue: this.page.getByRole('button', {name: 'TLS Security Level', exact: true}),
    DropdownOption: (option: string) => this.Containers.DropdownContainer.getByRole('option', {name: option, exact: true}),
  };

  Inputs = {
    MyNetwork: this.page.getByPlaceholder('My Network', {exact: true}),
    MyHostname: this.page.getByRole('textbox', {name: 'My Hostname', exact: true}),
    FallbackRelayHost: this.page.getByRole('textbox', {name: 'Fallback Relay Host', exact: true}),
    RelayHost: this.page.getByRole('textbox', {name: 'Relay Host', exact: true}),
    MyOrigin: this.page.getByRole('textbox', {name: 'My Origin', exact: true}),
    SMTPHeloName: this.page.getByRole('textbox', {name: 'SMTP HELO Name', exact: true}),
  };

  Toggles = {
    AddClientIPToHeader: this.page.getByRole('switch', {name: 'Add client IP to the header', exact: true}),
    AddUsernameToHeader: this.page.getByRole('switch', {name: 'Add username to the header', exact: true}),
    EnableAuthentication: this.page.getByRole('switch', {name: 'Enable Authentication', exact: true}),
  };

  Buttons = {
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
    Cancel: this.page.getByRole('button', {name: 'Cancel', exact: true}),
  };

  TableContainer= {
    Table: this.page.getByRole('table'),
    ColumnHeaders: this.page.getByRole('table').getByRole('columnheader'),
  };

  InstancesTableHeaders = ['Server Name', 'Antispam', 'Antivirus', 'Authentication', 'DKIM'];

  async checkDefaultToggleStates() {
    await expect.soft(this.Toggles.AddClientIPToHeader, '"Add client IP to the header" toggle should be enabled').toBeChecked();
    await expect.soft(this.Toggles.AddUsernameToHeader, '"Add username to the header" toggle should be disabled').not.toBeChecked();
    await expect.soft(this.Toggles.EnableAuthentication, '"Enable Authentication" toggle should be enabled').toBeChecked();
  }

  async checkTogglesSwitching() {
    for (const [name, toggle] of Object.entries(this.Toggles)) {
      const wasChecked = await toggle.isChecked();
      await toggle.click();
      await expect.soft(toggle, `"${name}" toggle should change to the opposite state`).toBeChecked({ checked: !wasChecked });
    }
  }
}
