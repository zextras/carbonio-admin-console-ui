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

  // A sortable column header: the column header cell holds a button named after the column.
  const columnHeader = (name: string) =>
    tableContainer
      .getByRole('columnheader', {name, exact: true})
      .getByRole('button', {name, exact: true});

  // The Customize panel of the table toolbar: density, width and column choices.
  const customizeButton = page
    .getByRole('toolbar', {name: 'Table actions', exact: true})
    .getByRole('button', {name: 'Customize', exact: true});
  const customizeDialog = page.getByRole('dialog', {name: 'Customize table', exact: true});
  const widthOption = (option: 'Standard' | 'Full width') =>
    customizeDialog.getByRole('radiogroup', {name: 'Width', exact: true}).getByRole('radio', {name: option, exact: true});

  // Width of the area the table is laid out in, in pixels. Measured on the toolbar, which spans
  // that area: the <table> sizes to its content and can be wider than the area, scrolling sideways.
  const tableAreaWidth = () =>
    page
      .getByRole('toolbar', {name: 'Table actions', exact: true})
      .boundingBox()
      .then((box) => box?.width ?? 0);

  // The emails of the listed rows, top to bottom: the order the list is sorted in.
  const rowOrder = () =>
    tableContainer
      .getByRole('row')
      .allTextContents()
      .then((texts) => texts.filter((text) => text.includes('@')));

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
    columnHeader,
    rowOrder,
    customizeButton,
    widthOption,
    tableAreaWidth,
  };
}
