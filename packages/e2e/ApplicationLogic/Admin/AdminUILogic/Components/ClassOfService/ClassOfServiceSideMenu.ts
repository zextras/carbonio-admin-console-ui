import {type Page} from '@playwright/test';

export function classOfServiceSideMenu(page: Page) {
  const features = page.locator('"Features"').nth(1);
  const preferences = page.locator('"Preferences"').last();
  const serverPools = page.locator('"Server Pools"').nth(1);
  const advanced = page.locator('"Advanced"').last();

  // The label changes once a COS is selected
  // (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/cos-list-panel.tsx:171-175).
  const inputInput = page.getByRole('combobox', {name: /^(Select a Class of Service|I want to see this COS)$/});

  const cosInDropdown = page.getByRole('listbox');

  async function selectCos(cosName: string) {
    await inputInput.fill(cosName);
    await cosInDropdown.getByRole('option', {name: cosName, exact: true}).click();
  }

  return {
    features,
    preferences,
    serverPools,
    advanced,
    selectCos,
  };
}
