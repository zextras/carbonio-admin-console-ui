import {expect} from '@playwright/test';
import {BaseTest, test} from '../../BaseTest';

test.describe('Admin. Domains. Resources tests. @AdminTests', async () => {
  let resourceName: string;
  let resourceEmail: string;

  test.beforeEach(async ({adminPageManager}) => {
    BaseTest.setAdminSuite.domains();
    resourceName = 'res' + Date.now().toString().slice(-6);
    resourceEmail = `${resourceName}@${BaseTest.domain}`;
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
    await adminPageManager.domainsSideMenu.List.Manage.Resources.click();
  });

  test.afterEach(async ({adminPage, adminApiManager}) => {
    await adminApiManager.deleteAdminAPI.DeleteCalendarResource(await adminApiManager.accountAPI.getCalendarResourceId(resourceEmail));
    await adminPage.close();
  });

  test('ATC02-09-01. Open Resources tab. Resources title should be visible @AdminTests', async ({adminPageManager}) => {
    await expect(adminPageManager.domainsResourcesList.Elements.Title, 'Resources title should be visible').toBeVisible();
  });

  test('ATC02-09-02. Open Resources tab. Search input and Resources table should be visible @AdminTests', async ({adminPageManager}) => {
    await expect(adminPageManager.domainsResourcesList.Elements.SearchInput, 'Search input should be visible').toBeVisible();
    await expect(adminPageManager.domainsResourcesList.Containers.TableContainer, 'Resources table should be visible').toBeVisible();
  });

  test('ATC02-09-03. Click Create Resource button. Create Resource modal should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await expect(adminPageManager.createResourceModal.Elements.Title, 'Create Resource modal should be visible').toBeVisible();
  });

  test('ATC02-09-04. Click Cancel in Create Resource modal. Create Resource modal should not be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.Buttons.Cancel.click();
    await expect(adminPageManager.createResourceModal.Elements.Title, 'Create Resource modal should not be visible').not.toBeVisible();
  });

  test('ATC02-09-05. Click Close in Create Resource modal. Create Resource modal should not be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.Buttons.Close.click();
    await expect(adminPageManager.createResourceModal.Elements.Title, 'Create Resource modal should not be visible').not.toBeVisible();
  });

  test('ATC02-09-06. Create a resource. The resource should be visible in the Resources table @AdminTests', async ({adminPageManager, adminApiManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.Elements.ResourceNameInput.fill(resourceName);
    await adminPageManager.createResourceModal.Elements.NameInput.fill(resourceName);
    await adminPageManager.createResourceModal.Buttons.Next.click();
    await adminPageManager.createResourceModal.Buttons.Next.click();
    await adminPageManager.createResourceModal.Buttons.Create.click();
    await expect(adminPageManager.domainsResourcesList.Elements.ResourceRow(resourceEmail), 'Resource should be visible in the Resources table').toBeVisible();
    await adminApiManager.deleteAdminAPI.DeleteCalendarResource(await adminApiManager.accountAPI.getCalendarResourceId(resourceEmail));
  });

  test('ATC02-09-07. Open Create Resource modal. Details, Sharing and Create tabs should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await expect(adminPageManager.createResourceModal.Tabs.Details, 'Details tab should be visible').toBeVisible();
    await expect(adminPageManager.createResourceModal.Tabs.Sharing, 'Sharing tab should be visible').toBeVisible();
    await expect(adminPageManager.createResourceModal.Tabs.Create, 'Create tab should be visible').toBeVisible();
  });

  test('ATC02-09-08. Open Create Resource modal. Cancel, Back and Next buttons should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await expect(adminPageManager.createResourceModal.Buttons.Cancel, 'Cancel button should be visible').toBeVisible();
    await expect(adminPageManager.createResourceModal.Buttons.Back, 'Back button should be visible').toBeVisible();
    await expect(adminPageManager.createResourceModal.Buttons.Next, 'Next button should be visible').toBeVisible();
  });

  test('ATC02-09-09. Details tab. Inputs should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.checkInputsAreVisible();
  });

  test('ATC02-09-10. Details tab. Dropdowns should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.checkDropdownsAreVisible();
  });

  test('ATC02-09-11. Sharing tab. Email input should be visible and Search for an account input should be disabled by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.Buttons.Next.click();
    await expect(adminPageManager.createResourceModal.Elements.EmailInput, 'Email input should be visible').toBeVisible();
    await expect(adminPageManager.createResourceModal.Elements.SearchAccountInput, 'Search for an account input should be disabled').toBeDisabled();
  });

  test('ATC02-09-12. Sharing tab. Add and Delete buttons should be disabled by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.Buttons.Next.click();
    await expect(adminPageManager.createResourceModal.Buttons.Add, 'Add button should be disabled').toBeDisabled();
    await expect(adminPageManager.createResourceModal.Buttons.Delete, 'Delete button should be disabled').toBeDisabled();
  });

  test('ATC02-09-13. Create tab. Default Type and Status should be displayed @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsResourcesList.Buttons.CreateResource.click();
    await adminPageManager.createResourceModal.Buttons.Next.click();
    await adminPageManager.createResourceModal.Buttons.Next.click();
    await expect(adminPageManager.createResourceModal.Elements.TypeValue, 'Type "Meeting Room" should be displayed').toBeVisible();
    await expect(adminPageManager.createResourceModal.Elements.StatusValue, 'Status "Active" should be displayed').toBeVisible();
  });
});
