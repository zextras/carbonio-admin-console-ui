import type {Page} from '@playwright/test';

export function sideSecondaryChatsWscMenu(page: Page) {
  const mainContainer = page.locator('[data-testid="SideSecondaryBarContainer"]');

  const conversationItem = mainContainer.locator('[data-testid="list-item"]');

  const yourVirtualRoomsButton = mainContainer.locator('"Your virtual rooms"');

  return {
    conversationItem,
    yourVirtualRoomsButton,
  };
}
