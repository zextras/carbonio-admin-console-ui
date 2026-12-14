import type {Page} from '@playwright/test';

export function chatWscInfo(page: Page) {
  // No accessible name in chats: the conversation info panel has no region role or name.
  const backgroundContainer = page.locator('[data-testid="background_container"]');

  const usersOnlineStatus = backgroundContainer.getByText(/Last seen|Online|Offline/i);

  return {
    backgroundContainer,
    usersOnlineStatus,
  };
}
