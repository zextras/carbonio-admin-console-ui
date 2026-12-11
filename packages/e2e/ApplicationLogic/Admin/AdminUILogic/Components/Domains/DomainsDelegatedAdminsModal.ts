import {type Page} from '@playwright/test';

export function domainsDelegatedAdminsModal(page: Page) {
  const mainContainer = page.locator('[class*="overlayContainer"]');

  return {
    mainContainer,
  };
}
