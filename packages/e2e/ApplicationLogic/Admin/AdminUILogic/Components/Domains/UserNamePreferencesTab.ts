import {Locator, Page} from 'playwright';
import {expect} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class UserNamePreferencesTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Toggles = {
    saveToSent: this.page.getByRole('switch', {name: 'Save to sent', exact: true}),
  };

  async clickToggle(toggle: Locator) {
    await toggle.waitFor({state: 'visible'});
    await toggle.click();
  }

  async expectToggleEnabled(toggle: Locator) {
    await expect(toggle).toBeChecked();
  }

  async expectToggleDisabled(toggle: Locator) {
    await expect(toggle).not.toBeChecked();
  }

  async disableToggle(toggle: Locator) {
    if (await toggle.isChecked()) {
      await this.clickToggle(toggle);
    }
    await this.expectToggleDisabled(toggle);
  }

  async enableToggle(toggle: Locator) {
    if (!(await toggle.isChecked())) {
      await this.clickToggle(toggle);
    }
    await this.expectToggleEnabled(toggle);
  }
};
