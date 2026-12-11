import {type Locator, type Page, expect} from '@playwright/test';

export function dashboard(page: Page) {
  const welcomeMessage = page.getByText('Carbonio Admin', {exact: true});
  const quickAccess = page.getByText('Quick Access to demo.zextras.io', {exact: true});
  const yourNotifications = page.getByText('Your Notifications', {exact: true});
  const serversList = page.getByRole('columnheader', {name: 'Server name', exact: true});

  // Accessibility gaps:
  // - the Quick Access "Open" buttons have the same name and no named container, so they are picked by position
  //   (carbonio-admin-console-ui apps/admin-ui-dashboard/src/views/dashboard/quick-access-view.tsx:24,33);
  // - the notification filter tabs have no tab role and no aria-selected, so the selected tab can only be found
  //   through its CSS-module class (packages/ui-components/src/components/navigation/TabBar.tsx:93-116).
  const openAccountsButton = page.getByRole('button', {name: 'Open', exact: true}).nth(0);
  const openMailingListButton = page.getByRole('button', {name: 'Open', exact: true}).nth(1);
  const goToNotificationButton = page.getByRole('button', {name: 'Go to notification', exact: true});
  const goToMailstoresServersListButton = page.getByRole('button', {name: 'Go to mailstores servers list', exact: true});
  const informationButton = page.getByText(/INFORMATION/);
  const selectedInformationButton = page.locator('div[class*=tabItemSelected]:has-text("Information")');
  const warningButton = page.getByText(/WARNING/);
  const selectedWarningButton = page.locator('div[class*=tabItemSelected]:has-text("Warning")');
  const errorButton = page.getByText(/^ERROR \(\d+\)$/);
  const selectedErrorButton = page.locator('div[class*=tabItemSelected]:has-text("Error")');
  const allButton = page.getByText(/ALL/);
  const selectedAllButton = page.locator('div[class*=tabItemSelected]:has-text("All")');

  const chevronLeft = page.getByRole('button', {name: 'Expand navigation', exact: true});

  // A Quick Access "Open" does nothing until the console has loaded the admin's domain
  // (openOperationView in apps/admin-ui-dashboard/src/views/dashboard/dashboard-view.tsx returns
  // while its queries are pending). Under load that outlasts the first click: click until the
  // dashboard is left.
  async function openQuickAccess(button: Locator) {
    await expect(async () => {
      if (await button.isVisible()) {
        await button.click({timeout: 2_000});
      }
      await expect(button).not.toBeVisible({timeout: 2_000});
    }, 'The Quick Access button should open its list').toPass({timeout: 20_000});
  }

  return {
    welcomeMessage,
    quickAccess,
    yourNotifications,
    serversList,
    openAccountsButton,
    openMailingListButton,
    goToNotificationButton,
    goToMailstoresServersListButton,
    informationButton,
    selectedInformationButton,
    warningButton,
    selectedWarningButton,
    errorButton,
    selectedErrorButton,
    allButton,
    selectedAllButton,
    chevronLeft,
    openQuickAccess,
  };
}
