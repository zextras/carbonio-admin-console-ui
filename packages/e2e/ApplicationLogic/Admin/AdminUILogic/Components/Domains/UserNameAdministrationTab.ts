import {expect, type Page} from '@playwright/test';

export function userNameAdministrationTab(page: Page) {
  const dropdownContainer = page.getByRole('listbox');
  const adminRightsTable = page.getByRole('table', {name: 'This account has Administration rights for', exact: true});

  const domainField = page.getByRole('combobox', {name: 'Domain', exact: true});
  const rightsAccessControlLists = page.getByRole('button', {name: /^Rights\s+\(Access Control Lists\)$/});
  const delegatedAdminTableCell = (cellText: string) => adminRightsTable.getByRole('cell').filter({hasText: cellText});

  const disabledSwitch = (toggleName: string) => page.getByRole('switch', {name: toggleName, exact: true, checked: false});

  const removeAllButton = page.getByRole('button', {name: 'REMOVE ALL', exact: true});
  const addButton = page.getByRole('button', {name: 'Add', exact: true});

  async function selectDomain(domain: string) {
    await domainField.fill(domain);
    await dropdownContainer.getByRole('option', {name: domain, exact: true}).click();
  }

  // The roles are the admin groups of the selected domain, which load after the domain is selected; until
  // they are there the select is disabled (admin console apps/admin-ui-domains/src/views/edit-account/
  // administration-section/admin-rights-section.tsx).
  async function selectRole(role: string) {
    await expect(rightsAccessControlLists, 'The roles of the domain should load').toBeEnabled();
    await rightsAccessControlLists.click();
    await dropdownContainer.getByRole('option', {name: role, exact: true}).click();
  }

  return {
    delegatedAdminTableCell,
    disabledSwitch,
    removeAllButton,
    addButton,
    selectDomain,
    selectRole,
  };
}
