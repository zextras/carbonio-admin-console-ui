import type {Page} from '@playwright/test';

export function sideSecondaryChatsWscMenu(page: Page) {
  // No accessible name in chats: the conversation bar has no name, and its items no listitem role or name.
  const mainContainer = page.locator('[data-testid="SideSecondaryBarContainer"]');

  // No accessible name in chats: conversation rows have no listitem role or name.
  const conversationItem = mainContainer.locator('[data-testid="list-item"]');

  const yourVirtualRoomsButton = mainContainer.getByRole('button', {name: 'Your virtual rooms', exact: true});

  // Shown instead of the conversation list when the user has no chats.
  const emptyListMessage = mainContainer.getByText('Chats and Groups will appear listed here.', {exact: true});

  const conversation = (name: string) => conversationItem.getByText(name, {exact: true});
  // No accessible name in chats: conversation rows have no name; any row shows the list has loaded.
  const anyConversation = conversationItem.first();

  return {
    conversation,
    anyConversation,
    emptyListMessage,
    yourVirtualRoomsButton,
  };
}
