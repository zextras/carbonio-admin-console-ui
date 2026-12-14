import {type Page} from '@playwright/test';

export function s3Connectors(page: Page) {
  const tableContainer = page.getByRole('table', {name: 'S3 connectors', exact: true});

  const input = page.getByRole('textbox', {name: 'Filter S3 List', exact: true});

  const createButton = page.getByRole('button', {name: 'CREATE A NEW S3', exact: true});

  return {
    tableContainer,
    input,
    createButton,
  };
}
