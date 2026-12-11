import {type Page} from '@playwright/test';

export function adminLoginPage(page: Page) {
  const loginInput = page.locator('input[type="text"]');
  const passwordInput = page.locator('input[type="Password"]');

  const loginButton = page.locator('button ds-text:text-is("Login")');

  async function login(username: string, password: string) {
    await passwordInput.fill(password);
    await loginInput.fill(username);
    await loginButton.click({timeout: 3000});
  }

  return {
    login,
  };
}
