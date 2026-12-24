import {expect, type Page} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsAdministratorsModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAdministratorsModal';
import {domainsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {globalAdministratorsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/GlobalAdministratorsList';
import {test as base} from '../../fixtures';
import {uniquePrefix} from '../../uniquePrefix';

type SeededAdmins = {prefix: string; admin: string; delegated: string};

const test = base.extend<{seededAdmins: SeededAdmins}>({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'domains');
    await domainsList(adminPage).waitUntilOpen();
    await domainsSideMenu(adminPage).administratorsItem.click();
    await use(adminPage);
  },
  // A global admin and a delegated admin named with a unique prefix, so a search for the prefix
  // lists exactly these two whatever other admins the server holds.
  seededAdmins: async ({adminPage, server, admin}, use, testInfo) => {
    const prefix = 'ga' + uniquePrefix(testInfo);
    const api = accountApi(adminPage, server.domain);
    const created = await Promise.all([
      api.createAdminAccount(`${prefix}admin@${server.domain}`, admin.password, 'admin'),
      api.createAdminAccount(`${prefix}deleg@${server.domain}`, admin.password, 'delegated'),
    ]);
    await use({prefix, admin: created[0].name, delegated: created[1].name});
    await deleteAdminApi(adminPage, server).deleteAccount(created.map(({id}) => id));
  },
});

// Searches first: admins other tests create in parallel can sort before it and push its row off page 1.
async function openAdministrator(page: Page, account: string) {
  const list = globalAdministratorsList(page);
  await list.searchInput.fill(account);
  await list.accountRow(account).click();
}

test.describe('Admin. Global administrators tests.', () => {
  test('ATC02-05-01. Open Global Administrators. Table and total count should be visible @shallow', async ({adminPage}) => {
    const list = globalAdministratorsList(adminPage);
    await expect(list.table, 'Administrators table should be visible').toBeVisible();
    await expect(list.totalCount, 'Total administrators count should be visible').toBeVisible();
  });

  test('ATC02-05-02. Open administrator details. Administrator modal should be visible @shallow', async ({adminPage, admin}) => {
    await openAdministrator(adminPage, admin.login);
    await expect(
      domainsAdministratorsModal(adminPage, admin.login).mainContainer,
      'Administrator details modal should be visible',
    ).toBeVisible();
  });

  test('ATC02-05-03. Verify administrator modal navigation tabs. All tabs should be visible @shallow', async ({adminPage, admin}) => {
    await openAdministrator(adminPage, admin.login);
    const modal = domainsAdministratorsModal(adminPage, admin.login);
    await expect(modal.generalTab, 'General tab should be visible').toBeVisible();
    await expect(modal.profileTab, 'Profile tab should be visible').toBeVisible();
    await expect(modal.configurationTab, 'Configuration tab should be visible').toBeVisible();
    await expect(modal.userPreferencesTab, 'User Preferences tab should be visible').toBeVisible();
    await expect(modal.securityTab, 'Security tab should be visible').toBeVisible();
    await expect(modal.administrationTab, 'Administration tab should be visible').toBeVisible();
    await expect(modal.delegatesTab, 'Delegates tab should be visible').toBeVisible();
  });

  test('ATC02-05-04. Close administrator modal. Administrator modal should not be visible @shallow', async ({adminPage, admin}) => {
    await openAdministrator(adminPage, admin.login);
    const modal = domainsAdministratorsModal(adminPage, admin.login);
    await expect(modal.mainContainer, 'Administrator details modal should be visible').toBeVisible();
    await modal.closeButton.click();
    await expect(modal.mainContainer, 'Administrator details modal should not be visible').toBeHidden();
  });

  test('ATC02-05-05. Search administrators by prefix. Only the seeded admins should be listed', async ({
    adminPage,
    seededAdmins,
  }) => {
    const list = globalAdministratorsList(adminPage);
    await list.searchInput.fill(seededAdmins.prefix);
    await expect(list.rowsMatching(seededAdmins.prefix), 'Both seeded admins should be listed').toHaveCount(2);
    await expect(list.accountRow(seededAdmins.admin), 'The global admin should be listed').toBeVisible();
    await expect(list.accountRow(seededAdmins.delegated), 'The delegated admin should be listed').toBeVisible();
  });

  test('ATC02-05-06. Filter administrators by type DelegatedAdmin. Only the delegated admin should be listed', async ({
    adminPage,
    seededAdmins,
  }) => {
    const list = globalAdministratorsList(adminPage);
    await list.searchInput.fill(seededAdmins.prefix);
    await expect(list.rowsMatching(seededAdmins.prefix), 'Both seeded admins should be listed').toHaveCount(2);
    await list.filterByType('DelegatedAdmin');
    await expect(list.rowsMatching(seededAdmins.prefix), 'Only the delegated admin should be listed').toHaveCount(1);
    await expect(
      list.typeCell(seededAdmins.delegated, 'DelegatedAdmin'),
      'The listed admin should be the delegated admin',
    ).toBeVisible();
  });

  test('ATC02-05-07. Open an administrator from the row action. The account modal should be visible', async ({
    adminPage,
    seededAdmins,
  }) => {
    const list = globalAdministratorsList(adminPage);
    await list.searchInput.fill(seededAdmins.prefix);
    await list.editAccountButton(seededAdmins.admin).click();
    await expect(
      domainsAdministratorsModal(adminPage, seededAdmins.admin).mainContainer,
      'Administrator details modal should be visible',
    ).toBeVisible();
  });
});
