import type {Page} from '@playwright/test';

export function mailsList(page: Page) {
  const mainContainer = page.locator('[data-testid="list-wrapper"]');

  const letter = mainContainer.locator('[data-testid*="ConversationListItem"], [data-testid*="MessageListItem"]');

  return {
    letter,
  };
}
