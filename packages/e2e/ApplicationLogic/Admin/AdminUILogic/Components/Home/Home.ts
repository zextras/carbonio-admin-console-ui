import {type Page} from '@playwright/test';

export function home(page: Page) {
  const title = page.getByText('Carbonio Admin', {exact: true});

  return {
    title,
  };
}
