import type {Page} from '@playwright/test';

export function mailDetails(page: Page) {
  // No accessible name in mails: the message panel has no region role or name.
  const mainContainer = page.locator('[data-testid="third-panel"]');

  return {
    mainContainer,
  };
}
