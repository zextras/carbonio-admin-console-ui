import {type Page} from '@playwright/test';

export function connectNewS3Modal(page: Page) {
  const mainContainer = page.getByRole('dialog', {name: 'Connect a New S3', exact: true});

  return {
    mainContainer,
  };
}
