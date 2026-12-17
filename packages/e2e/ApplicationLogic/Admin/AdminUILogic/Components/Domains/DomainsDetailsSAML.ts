import {type Locator, type Page, expect} from '@playwright/test';

export function domainsDetailsSaml(page: Page) {
  const importButton = page.getByRole('button', {name: 'IMPORT', exact: true});
  const generateSpCertificateButton = page.getByRole('button', {name: 'GENERATE SP CERTIFICATE', exact: true});
  const exportConfigurationButton = page.getByRole('button', {name: 'EXPORT CONFIGURATION', exact: true});
  const deleteConfigurationButton = page.getByRole('button', {name: 'DELETE CONFIGURATION', exact: true});
  const addButton = page.getByRole('button', {name: 'Add', exact: true});
  const updateButton = page.getByRole('button', {name: 'Update', exact: true});
  const removeButton = page.getByRole('button', {name: 'remove', exact: true});

  const importMetadataInput = page.getByRole('textbox', {name: 'Import the SAML Metadata from the IDP', exact: true});
  const selectAttributeInput = page.getByRole('textbox', {name: 'Select an Attribute to show its value', exact: true});
  const attributeValueInput = page.getByRole('textbox', {name: 'The Attribute Value will be displayed here', exact: true});

  const allowUnsecureSwitch = page.getByRole('switch', {name: 'Allow Unsecure', exact: true});

  const samlTable = page.getByRole('table', {name: 'Configuration', exact: true});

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
