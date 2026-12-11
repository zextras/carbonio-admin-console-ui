import type {Page} from '@playwright/test';
import {mainLocators} from '../../../adminActions';

export function deleteCosModal(page: Page) {
  const mainContainer = page.locator(mainLocators.modalWindowLocator);

  const confirmButton = mainContainer.locator('"Yes, Delete"');

  return {
    confirmButton,
  };
}
