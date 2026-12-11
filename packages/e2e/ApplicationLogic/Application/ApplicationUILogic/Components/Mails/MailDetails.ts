import type {Page} from '@playwright/test';

export function mailDetails(page: Page) {
  const mainContainer = page.locator('[data-testid="third-panel"]');

  return {
    mainContainer,
  };
}
