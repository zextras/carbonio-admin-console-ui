import { Page } from 'playwright';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class BackupSideMenu extends BaseAdminPage {
  constructor(page:Page) {
    super(page);
  }

  // Both sections have an "Advanced" entry. The Server Specifics entries are looked up in the
  // smallest block holding that section's header and its entries. The Global Server Settings
  // block contains the Server Specifics one, so its "Advanced" is the first of the two: the
  // global section comes first in the menu.
  private readonly ServerSpecificsHeader = this.page.getByRole('button', {name: 'Server Specifics', exact: true});
  private readonly ServerSection = this.page.locator('div')
    .filter({has: this.ServerSpecificsHeader})
    .filter({has: this.page.getByRole('button', {name: 'Configuration', exact: true})})
    .last();

  SideMenu = {
    GlobalServerSettings: this.page.getByRole('button', {name: 'Global Server Settings', exact: true}),
    ServersList: this.page.getByRole('button', {name: 'Servers List', exact: true}),
    ServerConfig: this.page.getByRole('button', {name: 'Server Config', exact: true}),
    Advanced: this.page.getByRole('button', {name: 'Advanced', exact: true}).first(),
    ServerSpecifics: this.ServerSpecificsHeader,
    Configuration: this.ServerSection.getByRole('button', {name: 'Configuration', exact: true}),
    AdvancedConfiguration: this.ServerSection.getByRole('button', {name: 'Advanced', exact: true}),
  };

  Textboxes = {
    Input: this.page.getByRole('combobox', {name: 'Select a Server'}),
  };
  
  Elements = {
    ServerDropdown: this.page.getByRole('listbox'),
  };
  
  async SelectServer(server: string) {
    await this.Textboxes.Input.fill(server);
    await this.Elements.ServerDropdown.getByRole('option', {name: server, exact: true}).click();
  };
}
