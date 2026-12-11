import { Locator, Page } from "playwright";
import { expect } from "@playwright/test";
import { BaseAdminPage } from "../../Pages/BaseAdminPage";

export class Dashboard extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Fields = {
    WelcomeMessage: this.page.getByText('Carbonio Admin', {exact: true}),
    QuickAccess: this.page.getByText('Quick Access to demo.zextras.io', {exact: true}),
    YourNotifications: this.page.getByText('Your Notifications', {exact: true}),
    ServersList: this.page.getByRole('columnheader', {name: 'Server name', exact: true}),
  };

  // Accessibility gaps:
  // - the Quick Access "Open" buttons have the same name and no named container, so they are picked by position
  //   (carbonio-admin-console-ui apps/admin-ui-dashboard/src/views/dashboard/quick-access-view.tsx:24,33);
  // - the notification filter tabs have no tab role and no aria-selected, so the selected tab can only be found
  //   through its CSS-module class (packages/ui-components/src/components/navigation/TabBar.tsx:93-116).
  Buttons = {
    OpenAccounts: this.page.getByRole('button', {name: 'Open', exact: true}).nth(0),
    OpenMailingList: this.page.getByRole('button', {name: 'Open', exact: true}).nth(1),
    GoToNotification: this.page.getByRole('button', {name: 'Go to notification', exact: true}),
    GoToMailstoresServersList: this.page.getByRole('button', {name: 'Go to mailstores servers list', exact: true}),
    Information: this.page.getByText(/INFORMATION/),
    SelectedInformation: this.page.locator('div[class*=tabItemSelected]:has-text("Information")'),
    Warning: this.page.getByText(/WARNING/),
    SelectedWarning: this.page.locator('div[class*=tabItemSelected]:has-text("Warning")'),
    Error: this.page.getByText(/^ERROR \(\d+\)$/),
    SelectedError: this.page.locator('div[class*=tabItemSelected]:has-text("Error")'),
    All: this.page.getByText(/ALL/),
    SelectedAll: this.page.locator('div[class*=tabItemSelected]:has-text("All")'),
  };

  Chevrons = {
    ChevronLeft: this.page.getByRole('button', {name: 'Expand navigation', exact: true}),
  };

  // A Quick Access "Open" does nothing until the console has loaded the admin's domain
  // (openOperationView in apps/admin-ui-dashboard/src/views/dashboard/dashboard-view.tsx returns
  // while its queries are pending). Under load that outlasts the first click: click until the
  // dashboard is left.
  async OpenQuickAccess(button: Locator) {
    await expect(async () => {
      if (await button.isVisible()) {
        await button.click({timeout: 2_000});
      }
      await expect(button).not.toBeVisible({timeout: 2_000});
    }, 'The Quick Access button should open its list').toPass({timeout: 20_000});
  }
}
