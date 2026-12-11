import {type Page} from '@playwright/test';

export function domainsResourcesList(page: Page) {
  const tableContainer = page.locator('[class*="_tableContainer_"]');

  const createResourceButton = page.getByRole('button', {name: 'Create Resource'});

  const title = page.locator('ds-text:text-is("Resources")').last();
  const searchInput = page.locator('input[name="Search…"]');
  const resourceRow = (email: string) => tableContainer.locator(`tr:has-text("${email}")`);

  return {
    tableContainer,
    createResourceButton,
    title,
    searchInput,
    resourceRow,
  };
}
