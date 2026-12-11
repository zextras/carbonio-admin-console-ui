import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {domainsAdministrationRights} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAdministrationRights';
import {domainsAdministratorsModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAdministratorsModal';
import {domainsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {adminSuite} from '../../allure';
import {test as base} from '../../fixtures';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'domains');
    await domainsList(adminPage).waitUntilOpen();
    await domainsSideMenu(adminPage).administratorsItem.click();
    await use(adminPage);
  },
});

test.describe('Admin. Domains tests. @AdminTests', () => {
  test.beforeEach(() => {
    adminSuite('domains');
  });

  test('ATC02-05-01. Open Domains Tab. All lists should be visible', async ({adminPage}) => {
    await expect(
      domainsAdministrationRights(adminPage).administrationTable,
      'Administration rights table should be visible',
    ).toBeVisible();
  });

  test('ATC02-05-02. Open administrator details. Administrator modal should be visible', async ({adminPage}) => {
    await domainsAdministrationRights(adminPage).account.first().click();
    await expect(
      domainsAdministratorsModal(adminPage).mainContainer,
      'Administrator details modal should be visible',
    ).toBeVisible();
  });

  test('ATC02-05-03. Verify administrator modal navigation tabs. All tabs should be visible', async ({adminPage}) => {
    await domainsAdministrationRights(adminPage).account.first().click();
    const modal = domainsAdministratorsModal(adminPage);
    await expect(modal.generalTab, 'General tab should be visible').toBeVisible();
    await expect(modal.profileTab, 'Profile tab should be visible').toBeVisible();
    await expect(modal.configurationTab, 'Configuration tab should be visible').toBeVisible();
    await expect(modal.userPreferencesTab, 'User Preferences tab should be visible').toBeVisible();
    await expect(modal.securityTab, 'Security tab should be visible').toBeVisible();
    await expect(modal.administrationTab, 'Administration tab should be visible').toBeVisible();
    await expect(modal.delegatesTab, 'Delegates tab should be visible').toBeVisible();
  });

  test('ATC02-05-04. Close administrator modal. Administrator modal should not be visible', async ({adminPage}) => {
    await domainsAdministrationRights(adminPage).account.first().click();
    const modal = domainsAdministratorsModal(adminPage);
    await expect(modal.mainContainer, 'Administrator details modal should be visible').toBeVisible();
    await modal.closeButton.click();
    await expect(modal.mainContainer, 'Administrator details modal should not be visible').not.toBeVisible();
  });
});
