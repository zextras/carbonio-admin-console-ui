import {type Page} from '@playwright/test';

export function domainsResourcesList(page: Page) {
  const tableContainer = page.getByRole('table', {name: 'Resources', exact: true});

  const createResourceButton = page.getByRole('button', {name: 'Create Resource', exact: true});

  const title = page.getByRole('heading', {name: 'Resources', exact: true});
  const searchInput = page.getByRole('searchbox', {name: `I'm looking for this resource…`, exact: true});
  const resourceRow = (email: string) => tableContainer.getByRole('row').filter({hasText: email});
  const selectRowCheckbox = (email: string) =>
    resourceRow(email).getByRole('checkbox', {name: 'Select row', exact: true});

  // The bulk bar replaces the search toolbar while rows are selected; its name counts the selection.
  const bulkToolbar = (selected: number) =>
    page.getByRole('toolbar', {name: `Bulk actions, ${selected} selected`, exact: true});
  const bulkActionButton = (selected: number, action: 'Close' | 'Delete') =>
    bulkToolbar(selected).getByRole('button', {name: action, exact: true});

  // The Undo toast of a reversible bulk action: an <output> holding the action's message.
  const undoButton = (message: string) =>
    page.getByRole('status').filter({hasText: message}).getByRole('button', {name: 'Undo', exact: true});

  const bulkConfirmDialog = page.getByRole('dialog', {name: 'Are you sure?', exact: true});
  const bulkConfirmButton = bulkConfirmDialog.getByRole('button', {name: 'Confirm', exact: true});

  // The editor a row click opens: a dialog named by the resource's email.
  const resourceEditor = (email: string) => page.getByRole('dialog', {name: email, exact: true});

  return {
    tableContainer,
    createResourceButton,
    title,
    searchInput,
    resourceRow,
    selectRowCheckbox,
    bulkToolbar,
    bulkActionButton,
    undoButton,
    bulkConfirmButton,
    resourceEditor,
  };
}
