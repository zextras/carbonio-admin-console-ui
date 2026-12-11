import {type Page} from '@playwright/test';

export function s3Connectors(page: Page) {
  const tableContainer = page.locator('[class*="_tableContainer_"]');

  const input = page.locator('[name="Filter S3 List"]');

  const createButton = page.locator('"CREATE A NEW S3"');

  return {
    tableContainer,
    input,
    createButton,
  };
}
