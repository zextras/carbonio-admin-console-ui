import { Page } from 'playwright';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class BackupSideMenu extends BaseAdminPage {
  constructor(page:Page) {
    super(page);
  }

  SideMenu = {
    GlobalServerSettings: this.page.locator('"Global Server Settings"'),
    ServersList: this.page.locator('"Servers List"'),
    ServerConfig: this.page.locator('"Server Config"').nth(1),
    Advanced: this.page.locator('"Advanced"').nth(1),
    ServerSpecifics: this.page.locator('"Server Specifics"'),
    Configuration: this.page.locator('"Configuration"'),
    AdvancedConfiguration: this.page.locator('"Advanced"').nth(2),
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
