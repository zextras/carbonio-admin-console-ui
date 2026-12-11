import {expect, type Locator, type Page} from '@playwright/test';
import {adminSideMenu} from './AdminUILogic/Components/AdminSideMenu';

export const mainLocators = {
  modalWindowLocator: '[data-testid*="modal"]',
  dropdownLocator: '[data-testid="dropdown-popper-list"]',
} as const;

export type AdminTab =
  | 'dashboard'
  | 'domains'
  | 'storage'
  | 'classOfService'
  | 'mailTransferAgent'
  | 'subscription'
  | 'privacy'
  | 'notifications'
  | 'backup'
  | 'legalHold'
  | 'operations';

const ADMIN_TAB_KEYS = {
  dashboard: 'dashboardTab',
  domains: 'domainsTab',
  storage: 'storageTab',
  classOfService: 'classOfServiceTab',
  mailTransferAgent: 'mailTransferAgentTab',
  subscription: 'subscriptionTab',
  privacy: 'privacyTab',
  notifications: 'notificationsTab',
  backup: 'backupTab',
  legalHold: 'legalHoldTab',
  operations: 'operationsTab',
} as const satisfies Record<AdminTab, string>;

export async function openAdminTab(page: Page, tab: AdminTab): Promise<void> {
  const menu = adminSideMenu(page);
  await menu.openMenuTab(menu[ADMIN_TAB_KEYS[tab]]);
}

// The admin console renders snackbars inside <section aria-label="Notifications">
// with aria-live regions and no test id (admin console snackbar-manager.tsx).
export function adminNotifications(page: Page) {
  const region = page.getByRole('region', {name: 'Notifications'});
  return {
    any: region.getByText(/\S/).first(),
    withText: (text: string) => region.getByText(text),
  };
}

export async function waitForNotificationHidden(page: Page): Promise<void> {
  const notifications = adminNotifications(page);
  await expect(notifications.any).toBeVisible();
  await expect(notifications.any).toBeHidden();
}

// Success snackbars have no close button and hide by themselves after 5 seconds, so
// waiting for them to disappear costs 5 seconds per call. Wait for the message to
// appear instead. The first wait makes sure an identical message from an earlier
// action is gone, so the message found belongs to this click.
export async function clickAndAwaitNotification(page: Page, trigger: Locator, text: string): Promise<void> {
  const notifications = adminNotifications(page);
  await expect(notifications.withText(text)).toBeHidden();
  await trigger.click();
  await expect(notifications.withText(text)).toBeVisible();
}

export async function repeatIfHidden(
  page: Page,
  elementToCheck: Locator,
  action: () => Promise<unknown> | unknown,
): Promise<void> {
  void page;
  // workaround for AJAX issue
  const timesToRepeat = 5;
  for (let counter = 0; counter < timesToRepeat; counter++) {
    try {
      await elementToCheck.waitFor({timeout: 3000});
      return;
    } catch {
      await action();
    }
  }
}

export async function reloadIfHidden(page: Page, elementToCheck: Locator): Promise<void> {
  // workaround for AJAX issue
  const timesToRepeat = 3;
  for (let counter = 0; counter < timesToRepeat; counter++) {
    try {
      await elementToCheck.waitFor({timeout: 5000});
      return;
    } catch {
      await page.reload();
    }
  }
}
