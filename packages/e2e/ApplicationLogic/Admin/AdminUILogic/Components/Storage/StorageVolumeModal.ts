import { Page, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class StorageVolumeModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    MainContainer: this.page.locator('[class*="overlayContainer"]'),
    DropdownContainer: this.page.getByRole('listbox'),
    DefinitionContainer: this.page.locator('[class*="_reviewCard_"]').nth(0),
    ConfigurationContainer: this.page.locator('[class*="_reviewCard_"]').nth(1),
  };

  Elements = {
    HeaderTitle: (serverName: string) => this.Containers.MainContainer.locator(`ds-text:has-text("${serverName} | Create Storage Volume")`),
    ReviewTitle: this.Containers.MainContainer.locator('[class*="reviewTitle"]:has-text("Review your selections")'),
  };

  Buttons = {
    Close: this.page.getByRole('button', {name: 'Close', exact: true}),
    Cancel: this.page.locator('button:has-text("Cancel")'),
    NextStep: this.page.locator('button:has-text("NEXT STEP")'),
  };

  Tabs = {
    Definition: this.Containers.MainContainer.locator('ds-text:has-text("DEFINITION")'),
    Config: this.Containers.MainContainer.locator('ds-text:has-text("CONFIG")'),
    Create: this.Containers.MainContainer.locator('ds-text:text-is("CREATE")'),
  };

  Inputs = {
    DefinitionVolumeName: this.Containers.MainContainer.locator('[name="volumeName"]'),
    ConfigPath: this.Containers.MainContainer.locator('[name="path"]'),
    ConfigCompressionThreshold: this.Containers.MainContainer.locator('[name="compressionThreshold"]'),
  };

  Dropdowns = {
    DefinitionStorageType: this.page.getByRole('button', {name: 'Storage Type', exact: true}),
  };

  RadioButtons = {
    PrimaryVolume: this.Containers.MainContainer.getByLabel('Primary Volume'),
    SecondaryVolume: this.Containers.MainContainer.getByLabel('Secondary Volume'),
    IndexVolume: this.Containers.MainContainer.getByLabel('Index Volume'),
  };

  Toggles = {
    EnableCompression: this.page.getByRole('switch', {name: 'Enable Compression', exact: true}),
    SetAsCurrent: this.page.getByRole('switch', {name: 'Set as current', exact: true}),
  };
}