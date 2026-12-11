import type {Browser, Page} from '@playwright/test';

export function loginPage(page: Page) {
  const mainContainer = page.locator('[data-testid="login-container"]');
  const formContainer = page.locator('[data-testid="form-container"]');

  return {
    mainContainer,
    formContainer,
  };
}

export async function openEndUserLoginPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage();
  await page.goto('/');
  return page;
}
