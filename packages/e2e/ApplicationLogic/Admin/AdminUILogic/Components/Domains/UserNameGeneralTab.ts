import {type Page} from '@playwright/test';

export function userNameGeneralTab(page: Page) {
  const mainContainer = page.locator('[class*="overlayContainer"]');

  const password = mainContainer.locator('[name="password"]');
  const reapeatPassword = mainContainer.locator('[name="repeatPassword"]');
  const languageDropdown = page.getByRole('button', {name: 'Language', exact: true});

  async function enterPassword(newPassword: string) {
    await password.click();
    await password.fill(newPassword);
    await reapeatPassword.click();
    await reapeatPassword.fill(newPassword);
  }

  const languageGermanOption = page.locator('"German - Deutsch"');

  return {
    languageDropdown,
    enterPassword,
    languageGermanOption,
  };
}
