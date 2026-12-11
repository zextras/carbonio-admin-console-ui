import {type Page} from '@playwright/test';

export function connectNewS3Modal(page: Page) {
  const mainContainer = page.locator('[class*="_overlayContainer"]');

  return {
    mainContainer,
  };
}
