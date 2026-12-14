import {expect, type Locator, type Page} from '@playwright/test';

// No accessible name in shell: the modals, dropdowns, secondary bar, new-item board and folder expanders have
// no role or name, so the screens reach them through these test ids.
export const appLocators = {
  modalWindowLocator: '[data-testid*="modal"]',
  dropdownLocator: '[data-testid="dropdown-popper-list"]',
  sideSecondaryBarLocator: '[data-testid="SideSecondaryBarContainer"]',
  newItemBoardLocator: '[data-testid="NewItemContainer"]',
  expandFoldersLocator: '[data-testid="ExpandMoreIcon"]',
  chevronDown: '[data-testid*="ChevronDown"]:not([data-testid*="Placeholder"])',
} as const;

// No accessible name in shell: dark mode is a class on the document's html element.
export function documentRoot(page: Page): Locator {
  return page.locator('html');
}

// Waits for a snackbar with this text to show: what an action answers is ordered once its message is on screen.
export async function waitForNotificationWithText(page: Page, text: string): Promise<void> {
  // No accessible name in shell: the snackbar has no status role.
  const notification = page.locator('[data-testid="snackbar"]').filter({hasText: text});
  await expect(notification).toBeVisible();
}

export async function waitForNotificationWithTextHidden(page: Page, text: string): Promise<void> {
  // No accessible name in shell: the snackbar has no status role.
  const notification = page.locator('[data-testid="snackbar"]').filter({hasText: text});
  await expect(notification).toBeVisible();
  await expect(notification).toBeHidden();
}

export async function repeatIfHidden(
  elementToCheck: Locator,
  action: () => Promise<unknown> | unknown,
): Promise<void> {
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
