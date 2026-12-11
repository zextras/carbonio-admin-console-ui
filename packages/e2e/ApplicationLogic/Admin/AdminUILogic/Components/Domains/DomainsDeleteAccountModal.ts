import {type Page} from '@playwright/test';

export function domainsDeleteAccountModal(page: Page) {
  const mainContainer = page.locator('[data-testid="modal"]');

  const deleteButton = mainContainer.locator('"Delete it"');

  return {
    deleteButton,
  };
}
