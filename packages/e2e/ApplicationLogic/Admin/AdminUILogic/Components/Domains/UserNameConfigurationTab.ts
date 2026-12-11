import {Locator, Page} from 'playwright';
import {expect} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class UserNameConfigurationTab extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Toggles = {
    groupChats: this.page.locator('[data-testid="inherited-carbonioWscGroupChatCreation"]'),
    privateChats: this.page.locator('[data-testid="inherited-carbonioWscPrivateChatCreation"]'),
    enableChat: this.page.locator('[data-testid="inherited-carbonioFeatureWscEnabled"]'),
    enableVideoCalls: this.page.locator('[data-testid="inherited-carbonioWscVideoCallEnabled"]'),
    showOnlineStatus: this.page.locator('[data-testid="inherited-carbonioWscShowUsersPresence"]'),
  };

  // Each toggle is an InheritedSwitch (ui-components inherited-switch.tsx): a switch inside the
  // `inherited-<attribute>` wrapper, followed by a reset button when the value is overridden.
  private toggleControl = (toggle: Locator) => toggle.getByRole('switch');

  async clickToggle(toggle: Locator) {
    await this.toggleControl(toggle).click();
  }

  async expectToggleEnabled(toggle: Locator) {
    await expect(this.toggleControl(toggle)).toBeChecked();
  }

  async expectToggleDisabled(toggle: Locator) {
    await expect(this.toggleControl(toggle)).not.toBeChecked();
  }

  // The state is read without waiting, so first wait for the switch. A short wait: a missing
  // switch (a known failure) makes the test fail in 5 s instead of 20 s.
  async waitForToggle(toggle: Locator) {
    await expect(this.toggleControl(toggle), 'The switch should be shown on the Configuration tab').toBeVisible({timeout: 5_000});
  }

  async disableToggle(toggle: Locator) {
    await this.waitForToggle(toggle);
    if (await this.toggleControl(toggle).isChecked()) {
      await this.clickToggle(toggle);
    }
    await this.expectToggleDisabled(toggle);
  }

  async enableToggle(toggle: Locator) {
    await this.waitForToggle(toggle);
    if (!(await this.toggleControl(toggle).isChecked())) {
      await this.clickToggle(toggle);
    }
    await this.expectToggleEnabled(toggle);
  }
};
