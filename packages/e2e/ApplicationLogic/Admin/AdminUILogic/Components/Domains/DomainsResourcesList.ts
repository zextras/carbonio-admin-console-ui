import {type Page} from '@playwright/test';

export function domainsResourcesList(page: Page) {
  const tableContainer = page.getByRole('table', {name: 'Resources', exact: true});

  const createResourceButton = page.getByRole('button', {name: 'Create Resource', exact: true});

  const title = page.getByRole('heading', {name: 'Resources', exact: true});
  const searchInput = page.getByRole('searchbox', {name: `I'm looking for this resource…`, exact: true});
  const resourceRow = (email: string) => tableContainer.getByRole('row').filter({hasText: email});

  return {
    tableContainer,
    createResourceButton,
    title,
    searchInput,
    resourceRow,
  };
}
