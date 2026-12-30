import {type Page} from '@playwright/test';
import {escapeRegExp} from '../../../adminActions';

export function cosList(page: Page) {
  // By name: the page the test comes from can still show other tables (the Dashboard has two).
  const cosListTable = page.getByRole('table', {name: 'COS List', exact: true});

  const searchInput = page.getByRole('searchbox', {name: "I'm looking for this Cos…", exact: true});
  const columnHeader = (columnName: string) => cosListTable.getByRole('columnheader', {name: columnName, exact: true});
  // The Cos Name cell of a COS: the one with its "Copy <name>" button. Matching the cell by name alone
  // also hits the actions cell ("General Information for <name>"). Case-insensitive: the list shows
  // names in lowercase.
  const columnCell = (cosName: string) => cosListTable.getByRole('cell')
      .filter({has: page.getByRole('button', {name: new RegExp(`^Copy ${escapeRegExp(cosName)}$`, 'i')})});

  async function getColumnCellsTexts(columnName: string) {
      const columnNames = await cosListTable.getByRole('columnheader').allInnerTexts();
      const columnIndex = columnNames.indexOf(columnName);
      // One browser call for the whole column: the list can redraw between separate reads of its rows.
      return cosListTable.getByRole('row').filter({has: page.getByRole('cell')}).evaluateAll(
        (rows, index) => rows.map((row) => (row as HTMLTableRowElement).cells[index]?.innerText ?? ''),
        columnIndex,
      );
  }

  async function searchFor(searchText: string) {
    await searchInput.pressSequentially(searchText);
  }

  return {
    cosListTable,
    columnHeader,
    columnCell,
    getColumnCellsTexts,
    searchFor,
  };
}
