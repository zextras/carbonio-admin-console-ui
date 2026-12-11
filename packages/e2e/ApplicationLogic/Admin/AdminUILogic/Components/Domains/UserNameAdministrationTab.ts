import {type Page} from '@playwright/test';
import {repeatIfHidden} from '../../../adminActions';

export function userNameAdministrationTab(page: Page) {
  const dropdownContainer = page.getByRole('listbox');
  const adminRightsTable = page.getByRole('table').filter({has: page.getByRole('columnheader', {name: /^Rights\s+\(Access Control Lists\)$/})});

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

  // dropdown needs time to load content after domain is selected, on the moment of writing threre is no
  // way to detects it is enabled, so the repeatIfHidden helper is used
  async function selectRole(role: string) {
    await repeatIfHidden(page, dropdownContainer.getByRole('option', {name: role, exact: true}), async () => {await rightsAccessControlLists.click();})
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
