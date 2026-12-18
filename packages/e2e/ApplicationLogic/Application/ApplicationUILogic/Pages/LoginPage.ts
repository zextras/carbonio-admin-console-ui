import type {Browser, Page} from '@playwright/test';

export function loginPage(page: Page) {
  // No accessible name in shell: the login page and its form have no landmark or name (the test reads the page background).
  const mainContainer = page.locator('[data-testid="login-container"]');
  // No accessible name in shell: the login form has no form role or name.
  const formContainer = page.locator('[data-testid="form-container"]');

  const formText = (text: string) => formContainer.getByText(text, {exact: true});
  // No accessible name in shell: the custom login logo has no name; it is identified by its URL.
  const formLogo = (src: string) => formContainer.locator(`[src="${src}"]`);

  return {
    mainContainer,
    formText,
    formLogo,
  };
}

export async function openEndUserLoginPage(browser: Browser): Promise<Page> {
  const page = await browser.newPage();
  await page.goto('/');
  return page;
}
