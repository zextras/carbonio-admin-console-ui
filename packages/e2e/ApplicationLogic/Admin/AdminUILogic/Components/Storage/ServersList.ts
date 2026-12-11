import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class ServersList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  // The storage servers list is a data table (apps/admin-ui-storage/src/views/servers-list/server-list-panel.tsx).
  Containers = {
    TableContainer: this.page.getByRole('table', {name: 'Servers List', exact: true}),
  };

  Elements = {
    SearchField: this.page.getByRole('searchbox', {name: 'Search a server', exact: true}),
  };
};
