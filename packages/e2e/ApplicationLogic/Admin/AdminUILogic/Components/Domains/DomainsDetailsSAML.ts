import { Locator, Page, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsDetailsSAML extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Buttons = {
    Import: this.page.locator('button >> text="IMPORT"'),
    GenerateSpCertificate: this.page.locator('button >> text="GENERATE SP CERTIFICATE"'),
    ExportConfiguration: this.page.locator('button >> text="EXPORT CONFIGURATION"'),
    DeleteConfiguration: this.page.locator('button >> text="DELETE CONFIGURATION"'),
    Add: this.page.locator('button >> text="Add"'),
    Update: this.page.locator('button >> text="Update"'),
    Remove: this.page.locator('button >> text="remove"'),
  };

  Inputs = {
    ImportMetadata: this.page.getByRole('textbox', {name: 'Import the SAML Metadata from the IDP', exact: true}),
    SelectAttribute: this.page.getByRole('textbox', {name: 'Select an Attribute to show its value', exact: true}),
    AttributeValue: this.page.getByRole('textbox', {name: 'The Attribute Value will be displayed here', exact: true}),
  };

  Toggles = {
    AllowUnsecure: this.page.getByRole('switch', {name: 'Allow Unsecure'}),
  };

  Tables = {
    SamlTable: this.page.locator('[class*="_tableContainer"]').first(),
  };

  async isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

   async checkDefaultToggleStates() {
    await this.isDisabled(this.Toggles.AllowUnsecure);
  }

  async checkInputsVisibility() {
    await expect(this.Inputs.ImportMetadata).toBeVisible();
    await expect(this.Inputs.SelectAttribute).toBeVisible();
    await expect(this.Inputs.AttributeValue).toBeVisible();
  }
}