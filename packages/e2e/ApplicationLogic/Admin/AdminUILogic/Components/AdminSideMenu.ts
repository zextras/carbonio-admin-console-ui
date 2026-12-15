import {type Locator, type Page} from '@playwright/test';

export function adminSideMenu(page: Page) {
  // The primary bar: a menu of buttons named by their view labels
  // (carbonio-admin-console-ui apps/admin-ui-bootstrap/src/shell/shell-primary-bar.tsx).
  const menu = page.getByRole('menu', {name: 'Main menu', exact: true});
  const tab = (name: string) => menu.getByRole('button', {name, exact: true});

  const dashboardTab = tab('Dashboard');
  const domainsTab = tab('Domains');
  const storageTab = tab('Storage');
  const classOfServiceTab = tab('COS');
  const mailTransferAgentTab = tab('Mail Trans. Agent');
  const subscriptionTab = tab('Subscriptions');
  const privacyTab = tab('Privacy');
  const notificationsTab = tab('Notifications');
  const backupTab = tab('Backup');
  const legalHoldTab = tab('Legal Hold');
  const operationsTab = tab('Operations');

  // Shown next to the icon only while the menu is expanded.
  const domainsLabel = menu.getByText('Domains', {exact: true});

  async function openMenuTab(tab: Locator) {
    await tab.click();
    // The pointer left on the button keeps its tooltip open over the page, and Escape does not close it:
    // move the pointer onto the page content.
    await page.getByRole('main').hover();
  }

  return {
    dashboardTab,
    domainsTab,
    storageTab,
    classOfServiceTab,
    mailTransferAgentTab,
    subscriptionTab,
    privacyTab,
    notificationsTab,
    backupTab,
    legalHoldTab,
    operationsTab,
    domainsLabel,
    openMenuTab,
  };
}
