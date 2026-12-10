import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsQuarantine extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('text="Quarantine"').nth(2),
  };

  Inputs = {
    QuarantineAccount: this.page.locator('[class*="_outerWrapper_"]').nth(0),
    RetentionPeriod: this.page.locator('[class*="_outerWrapper_"]').nth(1),
    Interval: this.page.locator('[class*="_outerWrapper_"]').nth(2),
  };

  Buttons = {
    DeleteAndRecreateQuarantineAccount: this.page.locator('button', { hasText: 'DELETE AND RE-CREATE QUARANTINE ACCOUNT' }),
    RefreshList: this.page.locator('button', { hasText: 'REFRESH LIST' }),
  };

  Tables = {
    MessagesTable: this.page.locator('table'),
  };

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.QuarantineAccount).not.toBeEmpty();
    await expect.soft(this.Inputs.RetentionPeriod).not.toBeEmpty();
    await expect.soft(this.Inputs.Interval).not.toBeEmpty();
  }
}