import {type Page} from '@playwright/test';

export function home(page: Page) {
  const title = page.locator('"Carbonio Admin"');

  return {
    title,
  };
}
