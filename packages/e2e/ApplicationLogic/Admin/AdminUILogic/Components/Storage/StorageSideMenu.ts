import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class StorageSideMenu extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('_react=[path="/manage/storage"]'),
    DropdownContainer: this.page.getByRole('listbox'),
  };

  List = {
    GlobalServers: {
      Header: this.page.locator('"Global Servers"'),
      ServersList: this.page.locator('[class*="listItem"]:has-text("Servers List")'),
      S3Connectors: this.page.locator('"S3 connectors"').nth(1),
    },
    ServerDetails: {
      Header: this.page.locator('"Server Details"'),
      DataVolumes: this.page.locator('[class*="listItem"]').locator('"Data Volumes"'),
      HSMSettings: this.page.locator('[class*="listItem"]').locator('"HSM Settings"'),
    },
  };

  Elements = {
    ServerInDropdown: this.Containers.DropdownContainer.getByRole('option'),
  };

  Textboxes = {
    SelectAServer: this.page.getByRole('combobox', {name: 'Select a Server'}),
  };

  Buttons = {
    ShowServers: this.page.getByRole('button', {name: 'Toggle suggestions'}),
  };

  async SelectServer(server: string) {
    await this.Textboxes.SelectAServer.fill(server);
    await this.Containers.DropdownContainer.getByRole('option', {name: server, exact: true}).click();
  };
};
