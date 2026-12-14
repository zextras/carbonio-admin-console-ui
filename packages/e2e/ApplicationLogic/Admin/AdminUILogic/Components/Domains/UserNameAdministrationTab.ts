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

  // The list of roles loads after the domain is selected, and at the moment of writing there is no way to
  // detect it is enabled, so the repeatIfHidden helper is used. The dropdown is opened first: waiting for an
  // option of a closed dropdown cost the helper's 3 s on every call.
  async function selectRole(role: string) {
    await rightsAccessControlLists.click();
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
