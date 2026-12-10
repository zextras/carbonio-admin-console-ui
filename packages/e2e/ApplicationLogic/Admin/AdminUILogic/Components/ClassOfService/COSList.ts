import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class COSList extends BaseAdminPage {
  constructor(page:Page) {
    super(page);
  }

  Containers  = {
    COSListTable: this.page.getByRole('table'),
  };

  Elements = {
    SearchInput: this.page.getByRole('textbox', {name: "I'm looking for this Cos…", exact: true}),
    ColumnHeader: (columnName: string) => this.Containers.COSListTable.getByRole('columnheader', {name: columnName, exact: true}),
    ColumnCell: (cellText: string) => this.Containers.COSListTable.getByRole('cell', {name: cellText}),
  };

  async getColumnCellsTexts(columnName: string) {
      const columnNames = await this.Containers.COSListTable.getByRole('columnheader').allInnerTexts();
      const columnIndex = columnNames.indexOf(columnName);
      const rows = await this.Containers.COSListTable.getByRole('row').filter({has: this.page.getByRole('cell')}).all();
      return Promise.all(rows.map((row) => row.getByRole('cell').nth(columnIndex).innerText()));
  }

  async searchFor(searchText: string) {
    await this.Elements.SearchInput.pressSequentially(searchText);
    await this.page.waitForTimeout(2000); // there is no other way to detect that page is redrawn to show search results
  }
}
