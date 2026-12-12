import type {Page} from '@playwright/test';

export function sideSecondaryChatsWscMenu(page: Page) {
  const mainContainer = page.locator('[data-testid="SideSecondaryBarContainer"]');

  const conversationItem = mainContainer.locator('[data-testid="list-item"]');

  const yourVirtualRoomsButton = mainContainer.locator('"Your virtual rooms"');

  // Shown instead of the conversation list when the user has no chats.
  const emptyListMessage = mainContainer.getByText('Chats and Groups will appear listed here.', {exact: true});

  return {
    conversationItem,
    emptyListMessage,
    yourVirtualRoomsButton,
  };
}
