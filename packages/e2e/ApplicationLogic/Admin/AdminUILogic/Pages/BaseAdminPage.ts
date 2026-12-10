import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "../../../BasePage";

export class BaseAdminPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  InheritedFields = {
    ResetButton: '"RESET"',
  };

  // The admin console renders snackbars inside <section aria-label="Notifications">
  // with aria-live regions and no test id (admin console snackbar-manager.tsx).
  // BasePage keeps the [data-testid="snackbar"] locators for the end-user tests.
  AdminNotifications = {
    Region: this.page.getByRole('region', {name: 'Notifications'}),
    Any: this.page.getByRole('region', {name: 'Notifications'}).getByText(/\S/).first(),
    WithText: (text: string) => this.page.getByRole('region', {name: 'Notifications'}).getByText(text),
  };

  async WaitForNotificationHiding() {
    await expect(this.AdminNotifications.Any).toBeVisible();
    await expect(this.AdminNotifications.Any).toBeHidden();
  }

  async WaitForNotificationWithTextHiding(text: string) {
    await expect(this.AdminNotifications.WithText(text)).toBeVisible();
    await expect(this.AdminNotifications.WithText(text)).toBeHidden();
  }

  async DoAnActionIfElementIsHidden(elementToCheck: Locator, action: Function): Promise<void> {
    // workaround for AJAX issue
    const timesToRepeat = 5;
    let counter = 0;
    while (counter < timesToRepeat) {
      try {
        await elementToCheck.waitFor({ timeout: 3000 });
        return;
      } catch (error) {
        await action();
      }
      counter++;
    }
  }

  async DoReloadIfElementIsHidden(elementToCheck: Locator): Promise<void> {
    // workaround for AJAX issue
    const timesToRepeat = 3;
    let counter = 0;
    //const targetTimeInMillis = new Date().getTime() + 10000;
    while (counter < timesToRepeat) {
      try {
        await elementToCheck.waitFor({ timeout: 5000 });
        return;
      } catch (error) {
        await this.page.reload();
      }
      counter++;
    }
  }
}
