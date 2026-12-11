import {type Locator, type Page, expect} from '@playwright/test';

export function domainsDetailsSaml(page: Page) {
  const importButton = page.locator('button >> text="IMPORT"');
  const generateSpCertificateButton = page.locator('button >> text="GENERATE SP CERTIFICATE"');
  const exportConfigurationButton = page.locator('button >> text="EXPORT CONFIGURATION"');
  const deleteConfigurationButton = page.locator('button >> text="DELETE CONFIGURATION"');
  const addButton = page.locator('button >> text="Add"');
  const updateButton = page.locator('button >> text="Update"');
  const removeButton = page.locator('button >> text="remove"');

  const importMetadataInput = page.getByRole('textbox', {name: 'Import the SAML Metadata from the IDP', exact: true});
  const selectAttributeInput = page.getByRole('textbox', {name: 'Select an Attribute to show its value', exact: true});
  const attributeValueInput = page.getByRole('textbox', {name: 'The Attribute Value will be displayed here', exact: true});

  const allowUnsecureSwitch = page.getByRole('switch', {name: 'Allow Unsecure'});

  const samlTable = page.locator('[class*="_tableContainer"]').first();

  async function isDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isDisabled(allowUnsecureSwitch);
  }

  async function checkInputsVisibility() {
    await expect(importMetadataInput).toBeVisible();
    await expect(selectAttributeInput).toBeVisible();
    await expect(attributeValueInput).toBeVisible();
  }

  return {
    importButton,
    generateSpCertificateButton,
    exportConfigurationButton,
    deleteConfigurationButton,
    addButton,
    updateButton,
    removeButton,
    samlTable,
    checkDefaultToggleStates,
    checkInputsVisibility,
  };
}
