import type {Page} from '@playwright/test';

export function chatWscInfo(page: Page) {
  const backgroundContainer = page.locator('[data-testid="background_container"]');

  const usersOnlineStatus = backgroundContainer.locator(
      'div[data-component="Text"] >> text=/Last seen|Online|Offline/i',
    );

  return {
    backgroundContainer,
    usersOnlineStatus,
  };
}
