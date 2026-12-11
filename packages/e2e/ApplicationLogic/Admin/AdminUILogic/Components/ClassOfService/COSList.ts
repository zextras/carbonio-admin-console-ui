import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class COSList extends BaseAdminPage {
  constructor(page:Page) {
    super(page);
  }

  Containers  = {
    // By name: the page the test comes from can still show other tables (the Dashboard has two).
    COSListTable: this.page.getByRole('table', {name: 'COS List', exact: true}),
  };

  Elements = {
    SearchInput: this.page.getByRole('searchbox', {name: "I'm looking for this Cos…", exact: true}),
    ColumnHeader: (columnName: string) => this.Containers.COSListTable.getByRole('columnheader', {name: columnName, exact: true}),
    // The Cos Name cell of a COS: the one with its "Copy <name>" button. Matching the cell by name alone
    // also hits the actions cell ("General Information for <name>"). Case-insensitive: the list shows
    // names in lowercase.
    ColumnCell: (cosName: string) => this.Containers.COSListTable.getByRole('cell')
      .filter({has: this.page.getByRole('button', {name: `Copy ${cosName}`})}),
  };

  async getColumnCellsTexts(columnName: string) {
      const columnNames = await this.Containers.COSListTable.getByRole('columnheader').allInnerTexts();
      const columnIndex = columnNames.indexOf(columnName);
      const rows = await this.Containers.COSListTable.getByRole('row').filter({has: this.page.getByRole('cell')}).all();
      return Promise.all(rows.map((row) => row.getByRole('cell').nth(columnIndex).innerText()));
  }

  async searchFor(searchText: string) {
    await this.Elements.SearchInput.pressSequentially(searchText);
  }
}
