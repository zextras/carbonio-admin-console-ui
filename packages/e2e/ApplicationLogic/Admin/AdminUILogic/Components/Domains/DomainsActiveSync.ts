import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsActiveSync extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.locator('text="ActiveSync"').nth(2),
    MobileDosProtectionTitle: this.page.locator('text="Mobile DOS Protection"'),
  };

  Buttons = {
    RestartJail: this.page.locator('button', { hasText: 'Restart Jail' }),
    PurgeActiveSync: this.page.locator('button', { hasText: 'Purge ActiveSync' }),
  };

  Toggles = {
    EnableMobileDosProtectionService: this.page.getByRole('switch', {name: 'Enable the Mobile DOS Protection Service'}),
  };

  Inputs = {
    JailDurationMs: this.page.getByRole('spinbutton', {name: 'Jail Duration (ms)', exact: true}),
    MaxNumberOfRequestsAllowed: this.page.getByRole('spinbutton', {name: 'Maximum number of Requests Allowed', exact: true}),
    TimeWindowForAllowedRequestsMs: this.page.getByRole('spinbutton', {name: 'Time Window for Allowed Requests (ms)', exact: true}),
  };

  async isToggleDisable(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async checkInputsNotEmpty() {
    await expect.soft(this.Inputs.JailDurationMs).not.toBeEmpty();
    await expect.soft(this.Inputs.MaxNumberOfRequestsAllowed).not.toBeEmpty();
    await expect.soft(this.Inputs.TimeWindowForAllowedRequestsMs).not.toBeEmpty();
  }
}