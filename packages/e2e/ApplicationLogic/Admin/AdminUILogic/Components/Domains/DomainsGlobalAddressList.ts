import { Page, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsGlobalAddressList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('"Global Address List"').nth(1),
  };

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
    ChangeToMenu: this.page.getByRole('menu', {name: 'CHANGE TO', exact: true}),
  };

  Buttons = {
    Create: this.page.locator('button >> text="Create"').nth(1),
    ReSync: this.page.locator('button >> text="RE-SYNC"'),
    Delete: this.page.locator('button >> text="DELETE"'),
  };

  Dropdowns = {
    ChangeTo: this.page.getByRole('button', {name: 'CHANGE TO', exact: true}),
    Interval: this.page.getByRole('button', {name: 'Interval', exact: true}),
  };

  Inputs = {
    LimitSearchResults: this.page.getByRole('textbox', {name: 'Limit search results from Address Book List to', exact: true}),
    PageSize: this.page.getByRole('textbox', {name: 'Page Size', exact: true}),
    GalUpdateFrequency: this.page.getByRole('spinbutton', {name: 'GAL Update Frequency (value)', exact: true}),
  };

  Tables = {
    GalSyncAccountsTable: this.page.locator('[class*="_tableContainer"]').first(),
  };

  async checkDefaultInputValues() {
    await expect(this.Inputs.LimitSearchResults).not.toBeEmpty();
    await expect(this.Inputs.PageSize).not.toBeEmpty();
    await expect(this.Inputs.GalUpdateFrequency).not.toBeEmpty();
  }
}