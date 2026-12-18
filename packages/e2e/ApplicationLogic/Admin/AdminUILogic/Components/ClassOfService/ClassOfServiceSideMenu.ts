import {type Page} from '@playwright/test';

export function classOfServiceSideMenu(page: Page) {
  const detailsItem = (name: string) =>
    page.getByRole('group', {name: 'Details', exact: true}).getByRole('button', {name, exact: true});
  const features = detailsItem('Features');
  const preferences = detailsItem('Preferences');
  const serverPools = detailsItem('Server Pools');
  const advanced = detailsItem('Advanced');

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
