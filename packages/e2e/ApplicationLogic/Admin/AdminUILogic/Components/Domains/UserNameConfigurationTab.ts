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

  private toggleControl = (toggle: Locator) =>
    toggle.locator('ds-icon[icon="ToggleRight"], ds-icon[icon="ToggleLeftOutline"]');

  async clickToggle(toggle: Locator) {
    await toggle.waitFor({state: 'visible'});
    await this.toggleControl(toggle).click();
  }

  async expectToggleEnabled(toggle: Locator) {
    await expect(toggle.locator('ds-icon[icon="ToggleRight"]')).toBeVisible();
  }

  async expectToggleDisabled(toggle: Locator) {
    await expect(toggle.locator('ds-icon[icon="ToggleLeftOutline"]')).toBeVisible();
  }

  async disableToggle(toggle: Locator) {
    if (await toggle.locator('ds-icon[icon="ToggleRight"]').isVisible()) {
      await this.clickToggle(toggle);
    }
    await this.expectToggleDisabled(toggle);
  }

  async enableToggle(toggle: Locator) {
    if (await toggle.locator('ds-icon[icon="ToggleLeftOutline"]').isVisible()) {
      await this.clickToggle(toggle);
    }
    await this.expectToggleEnabled(toggle);
  }
};
