import {expect, Page} from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly pageLocator: string;

  constructor(page : Page) {
    this.page = page;
  };

  mainLocators = {
    notificationLocator: '[data-testid="snackbar"]',
    notificationWithTextLocator: (text: string) => this.page.locator(`[data-testid="snackbar"]:has-text("${text}")`),
    modalWindowLocator: '[data-testid*="modal"]',
    dropdownLocator: '[data-testid="dropdown-popper-list"]',
    spinnerLocator: '[data-testid$="RefreshOutline"]',
    adminLogo: 'img[class*="shell-header__StyledLogo"]',
  };

  async WaitForNotificationHiding() {
    await expect(this.page.locator(this.mainLocators.notificationLocator)).toBeVisible();
    await expect(this.page.locator(this.mainLocators.notificationLocator)).toBeHidden();
  };

    async WaitForNotificationWithTextHiding(text: string) {
    await expect(this.mainLocators.notificationWithTextLocator(text)).toBeVisible();
    await expect(this.mainLocators.notificationWithTextLocator(text)).toBeHidden();
  };

  async WaitForLoaderSpinnerHidden() {
    const spinner = this.page.locator(this.mainLocators.spinnerLocator).first();
    try {
      await spinner.waitFor({ state: 'hidden', timeout: 3000 });
    } catch {
    }
  }
};
