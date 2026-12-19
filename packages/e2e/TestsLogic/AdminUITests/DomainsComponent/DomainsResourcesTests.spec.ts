import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsResourcesList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsResourcesList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {createResourceModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/CreateResourceModal';
import {test as base} from '../../fixtures';
import {uniquePrefix} from '../../uniquePrefix';

const test = base.extend({
  adminPage: async ({adminPage, server}, use) => {
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.resourcesItem.click();
    await use(adminPage);
  },
});

test.describe('Admin. Domains. Resources tests. @AdminTests', () => {
  let resourceName: string;
  let resourceEmail: string;

  test.beforeEach(({server}, testInfo) => {
    resourceName = 'res' + uniquePrefix(testInfo);
    resourceEmail = `${resourceName}@${server.domain}`;
  });

  test.afterEach(async ({adminPage, server}) => {
    const id = await accountApi(adminPage, server.domain).getCalendarResourceId(resourceEmail);
    await deleteAdminApi(adminPage, server).deleteCalendarResource(id);
  });

  test('ATC02-09-01. Open Resources tab. Resources title should be visible @AdminTests @shallow', async ({adminPage}) => {
    await expect(domainsResourcesList(adminPage).title, 'Resources title should be visible').toBeVisible();
  });

  test('ATC02-09-02. Open Resources tab. Search input and Resources table should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    const list = domainsResourcesList(adminPage);
    await expect(list.searchInput, 'Search input should be visible').toBeVisible();
    await expect(list.tableContainer, 'Resources table should be visible').toBeVisible();
  });

  test('ATC02-09-03. Click Create Resource button. Create Resource modal should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    await expect(
      createResourceModal(adminPage).title,
      'Create Resource modal should be visible',
    ).toBeVisible();
  });

  test('ATC02-09-04. Click Cancel in Create Resource modal. Create Resource modal should not be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.cancelButton.click();
    await expect(modal.title, 'Create Resource modal should not be visible').not.toBeVisible();
  });

  test('ATC02-09-05. Click Close in Create Resource modal. Create Resource modal should not be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.closeButton.click();
    await expect(modal.title, 'Create Resource modal should not be visible').not.toBeVisible();
  });

  test('ATC02-09-06. Create a resource. The resource should be visible in the Resources table @AdminTests', async ({
    adminPage,
    server,
  }) => {
    const list = domainsResourcesList(adminPage);
    await list.createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.resourceNameInput.fill(resourceName);
    await modal.nameInput.fill(resourceName);
    await modal.nextButton.click();
    await modal.nextButton.click();
    await modal.createButton.click();
    await expect(list.resourceRow(resourceEmail), 'Resource should be visible in the Resources table').toBeVisible();
    const id = await accountApi(adminPage, server.domain).getCalendarResourceId(resourceEmail);
    await deleteAdminApi(adminPage, server).deleteCalendarResource(id);
  });

  test('ATC02-09-07. Open Create Resource modal. Details, Sharing and Create tabs should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await expect(modal.detailsTab, 'Details tab should be visible').toBeVisible();
    await expect(modal.sharingTab, 'Sharing tab should be visible').toBeVisible();
    await expect(modal.createTab, 'Create tab should be visible').toBeVisible();
  });

  test('ATC02-09-08. Open Create Resource modal. Cancel, Back and Next buttons should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await expect(modal.cancelButton, 'Cancel button should be visible').toBeVisible();
    await expect(modal.backButton, 'Back button should be visible').toBeVisible();
    await expect(modal.nextButton, 'Next button should be visible').toBeVisible();
  });

  test('ATC02-09-09. Details tab. Inputs should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    await createResourceModal(adminPage).checkInputsAreVisible();
  });

  test('ATC02-09-10. Details tab. Dropdowns should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    await createResourceModal(adminPage).checkDropdownsAreVisible();
  });

  test('ATC02-09-11. Sharing tab. Email input should be visible and Search for an account input should be disabled by default @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.nextButton.click();
    await expect(modal.emailInput, 'Email input should be visible').toBeVisible();
    await expect(modal.searchAccountInput, 'Search for an account input should be disabled').toBeDisabled();
  });

  test('ATC02-09-12. Sharing tab. Add and Delete buttons should be disabled by default @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.nextButton.click();
    await expect(modal.addButton, 'Add button should be disabled').toBeDisabled();
    await expect(modal.deleteButton, 'Delete button should be disabled').toBeDisabled();
  });

  test('ATC02-09-13. Create tab. Default Type and Status should be displayed @AdminTests @shallow', async ({adminPage}) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.nextButton.click();
    await modal.nextButton.click();
    await expect(modal.typeValue, 'Type "Meeting Room" should be displayed').toHaveText('Meeting Room');
    await expect(modal.statusValue, 'Status "Active" should be displayed').toHaveText('Active');
  });
});
