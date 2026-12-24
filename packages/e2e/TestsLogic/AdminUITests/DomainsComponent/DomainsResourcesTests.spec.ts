import { expect } from '@playwright/test';
import { escapeRegExp, openAdminTab } from '../../../ApplicationLogic/Admin/adminActions';
import { accountApi } from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import { deleteAdminApi } from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import { domainsAdministratorsModal } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAdministratorsModal';
import { domainsResourcesList } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsResourcesList';
import { domainsSideMenu } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import { createResourceModal } from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Modals/CreateResourceModal';
import { test as base } from '../../fixtures';
import { uniquePrefix } from '../../uniquePrefix';

type SeededResource = { name: string; email: string };

type SeededResources = {
  // Shared by the names and emails of both resources: searching it lists exactly these two.
  prefix: string;
  // first is a Location, second a Equipment: sorting by type lists second first.
  first: SeededResource;
  second: SeededResource;
};

function seededResource(prefix: string, suffix: string, domain: string): SeededResource {
  const name = `${prefix}${suffix}`;
  return { name, email: `${name}@${domain}` };
}

const test = base.extend<{ resources: SeededResources }>({
  adminPage: async ({ adminPage, server }, use) => {
    await openAdminTab(adminPage, 'domains');
    const menu = domainsSideMenu(adminPage);
    await menu.selectDomain(server.domain);
    await menu.resourcesItem.click();
    await use(adminPage);
  },

  // Two active Location resources created over SOAP, only for the tests that ask for them; deleted
  // after the test (a resource the test already deleted is skipped).
  resources: async ({ adminPage, server }, use, testInfo) => {
    const prefix = 'res' + uniquePrefix(testInfo);
    const first = seededResource(prefix, 'a', server.domain);
    const second = seededResource(prefix, 'b', server.domain);
    const api = accountApi(adminPage, server.domain);
    await Promise.all([
      api.createCalendarResource(first.email, first.name),
      api.createCalendarResource(second.email, second.name, 'Equipment'),
    ]);
    await use({ prefix, first, second });
    const ids = await Promise.all(
      [first, second].map(({ email }) => api.getCalendarResourceId(email)),
    );
    await Promise.all(
      ids.map((id) => deleteAdminApi(adminPage, server).deleteCalendarResource(id)),
    );
  },
});

test.describe('Admin. Domains. Resources tests.', () => {
  let resourceName: string;
  let resourceEmail: string;

  test.beforeEach(({ server }, testInfo) => {
    resourceName = 'res' + uniquePrefix(testInfo);
    resourceEmail = `${resourceName}@${server.domain}`;
  });

  test.afterEach(async ({ adminPage, server }) => {
    const id = await accountApi(adminPage, server.domain).getCalendarResourceId(resourceEmail);
    await deleteAdminApi(adminPage, server).deleteCalendarResource(id);
  });

  test('ATC02-09-01. Open Resources tab. Resources title should be visible @shallow', async ({
    adminPage,
  }) => {
    await expect(
      domainsResourcesList(adminPage).title,
      'Resources title should be visible',
    ).toBeVisible();
  });

  test('ATC02-09-02. Open Resources tab. Search input and Resources table should be visible @shallow', async ({
    adminPage,
  }) => {
    const list = domainsResourcesList(adminPage);
    await expect(list.searchInput, 'Search input should be visible').toBeVisible();
    await expect(list.tableContainer, 'Resources table should be visible').toBeVisible();
  });

  test('ATC02-09-03. Click Create Resource button. Create Resource modal should be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    await expect(
      createResourceModal(adminPage).title,
      'Create Resource modal should be visible',
    ).toBeVisible();
  });

  test('ATC02-09-04. Click Cancel in Create Resource modal. Create Resource modal should not be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await expect(modal.title, 'Create Resource modal should be open').toBeVisible();
    await modal.cancelButton.click();
    await expect(modal.title, 'Create Resource modal should not be visible').toBeHidden();
  });

  test('ATC02-09-05. Click Close in Create Resource modal. Create Resource modal should not be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await expect(modal.title, 'Create Resource modal should be open').toBeVisible();
    await modal.closeButton.click();
    await expect(modal.title, 'Create Resource modal should not be visible').toBeHidden();
  });

  test('ATC02-09-06. Create a resource. The resource should be visible in the Resources table', async ({
    adminPage,
  }) => {
    const list = domainsResourcesList(adminPage);
    await list.createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.resourceNameInput.fill(resourceName);
    await modal.nameInput.fill(resourceName);
    await modal.nextButton.click();
    await modal.nextButton.click();
    await modal.createButton.click();
    await expect(
      list.resourceRow(resourceEmail),
      'Resource should be visible in the Resources table',
    ).toBeVisible();
  });

  test('ATC02-09-07. Open Create Resource modal. Details, Sharing and Create tabs should be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await expect(modal.detailsTab, 'Details tab should be visible').toBeVisible();
    await expect(modal.sharingTab, 'Sharing tab should be visible').toBeVisible();
    await expect(modal.createTab, 'Create tab should be visible').toBeVisible();
  });

  test('ATC02-09-08. Open Create Resource modal. Cancel, Back and Next buttons should be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await expect(modal.cancelButton, 'Cancel button should be visible').toBeVisible();
    await expect(modal.backButton, 'Back button should be visible').toBeVisible();
    await expect(modal.nextButton, 'Next button should be visible').toBeVisible();
  });

  test('ATC02-09-09. Details tab. Inputs should be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    await createResourceModal(adminPage).checkInputsAreVisible();
  });

  test('ATC02-09-10. Details tab. Dropdowns should be visible @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    await createResourceModal(adminPage).checkDropdownsAreVisible();
  });

  test('ATC02-09-11. Sharing tab. Email input should be visible and Search for an account input should be disabled by default @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.nextButton.click();
    await expect(modal.emailInput, 'Email input should be visible').toBeVisible();
    await expect(
      modal.searchAccountInput,
      'Search for an account input should be disabled',
    ).toBeDisabled();
  });

  test('ATC02-09-12. Sharing tab. Add and Delete buttons should be disabled by default @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.nextButton.click();
    await expect(modal.addButton, 'Add button should be disabled').toBeDisabled();
    await expect(modal.deleteButton, 'Delete button should be disabled').toBeDisabled();
  });

  test('ATC02-09-13. Create tab. Default Type and Status should be displayed @shallow', async ({
    adminPage,
  }) => {
    await domainsResourcesList(adminPage).createResourceButton.click();
    const modal = createResourceModal(adminPage);
    await modal.nextButton.click();
    await modal.nextButton.click();
    await expect(modal.typeValue, 'Type "Meeting Room" should be displayed').toHaveText(
      'Meeting Room',
    );
    await expect(modal.statusValue, 'Status "Active" should be displayed').toHaveText('Active');
  });
});

test.describe('Admin. Domains. Resources list tests.', () => {
  test('ATC02-09-14. Search for a resource. Only the matching resource should be listed', async ({
    adminPage,
    resources,
  }) => {
    const list = domainsResourcesList(adminPage);
    const seededRows = list.resourceRow(resources.prefix);
    await list.searchInput.fill(resources.prefix);
    await expect(seededRows, 'Both seeded resources should match their shared prefix').toHaveCount(
      2,
    );
    await list.searchInput.fill(resources.first.name);
    await expect(seededRows, 'Only one seeded resource should match its full name').toHaveCount(1);
    await expect(
      list.resourceRow(resources.first.email),
      'The searched resource should be listed',
    ).toBeVisible();
  });

  test('ATC02-09-15. Close two resources in bulk, then undo. Both should be closed, then active again', async ({
    adminPage,
    server,
    resources,
  }) => {
    const list = domainsResourcesList(adminPage);
    const api = accountApi(adminPage, server.domain);
    const { first, second } = resources;
    await list.searchInput.fill(resources.prefix);
    await list.selectRowCheckbox(first.email).check();
    await list.selectRowCheckbox(second.email).check();
    await list.bulkActionButton(2, 'Close').click();

    await expect
      .poll(() => api.getCalendarResourceStatus(first.email), 'The first resource should be closed')
      .toBe('closed');
    await expect
      .poll(
        () => api.getCalendarResourceStatus(second.email),
        'The second resource should be closed',
      )
      .toBe('closed');

    await list.undoButton('2 resources closed').click();

    await expect
      .poll(
        () => api.getCalendarResourceStatus(first.email),
        'The first resource should be active again',
      )
      .toBe('active');
    await expect
      .poll(
        () => api.getCalendarResourceStatus(second.email),
        'The second resource should be active again',
      )
      .toBe('active');
  });

  test('ATC02-09-17. Select a resource, then click another row. Both should be selected and no editor should open', async ({
    adminPage,
    resources,
  }) => {
    const list = domainsResourcesList(adminPage);
    const { first, second } = resources;
    await list.searchInput.fill(resources.prefix);
    await expect(list.resourceRow(resources.prefix), 'Both seeded resources should be listed').toHaveCount(2);
    await list.selectRowCheckbox(first.email).check();
    await expect(list.bulkToolbar(1), 'One resource should be selected').toBeVisible();

    await list.resourceRow(second.email).click();

    await expect(list.selectRowCheckbox(second.email), 'The clicked resource should be selected').toBeChecked();
    await expect(list.bulkToolbar(2), 'Both resources should be selected').toBeVisible();
    await expect(list.resourceEditor(second.email), 'The editor should not open').toBeHidden();
  });

  test('ATC02-09-18. Sort by the Type column. Equipment should be listed before Location, then after it', async ({
    adminPage,
    resources,
  }) => {
    const list = domainsResourcesList(adminPage);
    const { first, second } = resources;
    await list.searchInput.fill(resources.prefix);
    await expect(list.resourceRow(resources.prefix), 'Both seeded resources should be listed').toHaveCount(2);

    await list.columnHeader('Type').click();

    await expect
      .poll(() => list.rowOrder(), 'Equipment should sort before Location')
      .toEqual([expect.stringContaining(second.email), expect.stringContaining(first.email)]);

    await list.columnHeader('Type').click();

    await expect
      .poll(() => list.rowOrder(), 'Sorting the other way lists Location first')
      .toEqual([expect.stringContaining(first.email), expect.stringContaining(second.email)]);
  });

  // The domains content panel is capped (1125px, 981px with the main menu expanded); at the
  // 1536px viewport Full width lifts the cap by about 100px, so a 50px margin proves it.
  test('ATC02-09-19. Choose Full width in Customize. The table should widen, stay wide after a reload and narrow back with Standard', async ({
    adminPage,
  }) => {
    const list = domainsResourcesList(adminPage);
    await expect(list.tableContainer, 'The Resources table should be visible').toBeVisible();
    const standardWidth = await list.tableAreaWidth();

    await list.customizeButton.click();
    await list.widthOption('Full width').check();

    await expect.poll(() => list.tableAreaWidth(), 'The table should get wider').toBeGreaterThan(standardWidth + 50);

    await adminPage.reload();
    await expect(list.tableContainer, 'The Resources table should be visible again').toBeVisible();

    await expect
      .poll(() => list.tableAreaWidth(), 'The table should stay wide after a reload')
      .toBeGreaterThan(standardWidth + 50);

    await list.customizeButton.click();
    await list.widthOption('Standard').check();

    await expect.poll(() => list.tableAreaWidth(), 'The table should narrow back').toBeCloseTo(standardWidth, 0);
  });

  test('ATC02-09-20. Activate a closed and a locked resource in bulk, then undo. Both should be active, then back to closed and locked', async ({
    adminPage,
    server,
    resources,
  }) => {
    const list = domainsResourcesList(adminPage);
    const api = accountApi(adminPage, server.domain);
    const { first, second } = resources;
    await api.setCalendarResourceStatus(first.email, 'closed');
    await api.setCalendarResourceStatus(second.email, 'locked');
    await list.searchInput.fill(resources.prefix);
    // Activate skips rows it sees as active: wait for the search results, not the rows of the
    // previous list that stay shown while they load.
    await expect(list.resourceRow(first.email), 'The first resource should show as closed').toContainText('Closed');
    await expect(list.resourceRow(second.email), 'The second resource should show as locked').toContainText('Locked');
    await list.selectRowCheckbox(first.email).check();
    await list.selectRowCheckbox(second.email).check();
    await list.bulkActionButton(2, 'Activate').click();

    await expect
      .poll(() => api.getCalendarResourceStatus(first.email), 'The closed resource should be active')
      .toBe('active');
    await expect
      .poll(() => api.getCalendarResourceStatus(second.email), 'The locked resource should be active')
      .toBe('active');

    await list.undoButton('2 resources activated').click();

    await expect
      .poll(() => api.getCalendarResourceStatus(first.email), 'The first resource should be closed again')
      .toBe('closed');
    await expect
      .poll(() => api.getCalendarResourceStatus(second.email), 'The second resource should be locked again')
      .toBe('locked');
  });

  test('ATC02-09-21. Open a resource from the list, reload, then go back. The editor should open at its own address and go back to the list @shallow', async ({
    adminPage,
    server,
    resources,
  }) => {
    const list = domainsResourcesList(adminPage);
    const { first } = resources;
    const editor = domainsAdministratorsModal(adminPage, first.email);
    const id = await accountApi(adminPage, server.domain).getCalendarResourceId(first.email);
    await list.searchInput.fill(resources.prefix);
    await expect(list.resourceRow(resources.prefix), 'Both seeded resources should be listed').toHaveCount(2);

    await list.resourceRow(first.email).click();

    await expect(editor.mainContainer, 'The editor should open in place of the list').toBeVisible();
    await expect(adminPage, 'The address should name the edited resource').toHaveURL(
      new RegExp(`/resources/edit/${escapeRegExp(String(id))}$`),
    );
    await expect(list.searchInput, 'The list should give way to the editor').toBeHidden();

    await adminPage.reload();
    await expect(editor.mainContainer, 'The editor should reopen from its address').toBeVisible();

    await editor.backButton.click();
    await expect(list.searchInput, 'Going back should show the list again').toBeVisible();
    await expect(adminPage, 'Going back should return to the list address').toHaveURL(/\/resources$/);
    await expect(editor.mainContainer, 'The editor should be closed').toBeHidden();
  });
});
