import {BaseAdminPage} from '../../Pages/BaseAdminPage';
import {Page} from '@playwright/test';

export class Notifications extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    NotificationsTable: this.page.locator('table'),
  };

  Elements = {
    NotifictionsList: this.page.locator('"Notifications List"'),
  };

  Buttons = {
    All: this.page.locator('[data-testid*="KeypadOutline"]'),
    Information: this.page.locator('[data-testid*="InfoOutlin"]'),
    Warning: this.page.locator('[data-testid*="AlertTriangleOutline"]'),
    Error: this.page.locator('[data-testid*="CloseCircleOutline"]'),
  };
};
