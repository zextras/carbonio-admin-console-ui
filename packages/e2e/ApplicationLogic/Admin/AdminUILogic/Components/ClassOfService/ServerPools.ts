import { Page, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class ServerPools extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  // Accessibility gap: the page and section titles are <strong> text, not headings, and "Server Pools" also appears
  // in the breadcrumb and the side menu before the title, so the title is the last match
  // (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/cos-server-pools/cos-server-pools.tsx:213,238).
  Elements = {
    Title: this.page.getByText('Server Pools', {exact: true}).last(),
    GeneralOptionsTitle: this.page.getByText('General Options', {exact: true}),
  };

  Buttons = {
    Enable: this.page.getByRole('button', {name: 'enable', exact: true}),
    Disable: this.page.getByRole('button', {name: 'disable', exact: true}),
  };

  Inputs = {
    SearchServer: this.page.getByRole('textbox', {name: 'Search for a specific server', exact: true}),
  };

  Toggles = {
    LimitServerPool: this.page.getByRole('switch', {name: 'Limit server pool available for creating new users in this COS', exact: true}),
  };

  Tables = {
    // The table has no accessible name; it is identified by its "Name Server" column, because the
    // COS General Information tables (domains, accounts) can still be on screen right after navigating.
    ServerPoolsTable: this.page.getByRole('table').filter({has: this.page.getByRole('columnheader', {name: 'Name Server', exact: true})}),
    ServerRow: (serverName: string) => this.Tables.ServerPoolsTable.getByRole('row', {name: serverName}),
  };
}
