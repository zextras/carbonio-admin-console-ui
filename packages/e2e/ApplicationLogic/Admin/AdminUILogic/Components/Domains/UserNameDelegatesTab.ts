import {type Page} from '@playwright/test';

export function userNameDelegatesTab(page: Page) {
  const mainContainer = page.locator('[class*="_overlayContainer"]');

  const readWriteSection = (userName: string) => mainContainer.locator('[class*="_tableContainer"]').locator(`text="${userName}"`).nth(0);
  const sendSection = (userName: string) => mainContainer.locator('[class*="_tableContainer"]').locator(`text="${userName}"`).nth(1);

  return {
    readWriteSection,
    sendSection,
  };
}
