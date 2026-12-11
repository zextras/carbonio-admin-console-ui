import {BaseTest, test} from '../../BaseTest';
import {expect} from '@playwright/test';

test.describe('Admin. Class of Service tests. @AdminTests', async () => {
  // afterAll deletes every custom COS, so it must run once, after all the tests, and never
  // while COSComponent creates its own (both files hold the custom-cos lock).
  test.describe.configure({mode: 'default', lock: 'custom-cos'});

  test.beforeEach(async ({adminPageManager}) => {
    await expect(adminPageManager.home.Elements.Title).toBeVisible();
  });

  test.afterEach(async ({adminPageManager}) => {
    await adminPageManager.page.close();
  });

  test.afterAll(async ({ adminApiManager }) => {
    await adminApiManager.cosApi.DeleteAllCustomCos();
  });
  
  test('ATC05-01-01. Verify COS List is visible after clicking on COS List tab @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List table should be visible').toBeVisible();
    await expect(adminPageManager.cosList.Elements.ColumnHeader("Cos Name"), 'Cos Name column should be visible').toBeVisible();
    // The Status column was removed when the list became a data table (60d79f654).
    await expect(adminPageManager.cosList.Elements.ColumnHeader("Description"), 'Description column should be visible').toBeVisible();
  });

  test('ATC05-01-02. Verify Search in COS List is working  @AdminTests', async ({adminPageManager, adminApiManager}, testInfo) => { 
    const cosName = BaseTest.getUniquePrefix(testInfo) + " Autotest COS"
    const cosDescription = BaseTest.getUniquePrefix(testInfo) + " Autotest Description"
    const cosNotes = BaseTest.getUniquePrefix(testInfo) + " Autotest Notes"
  
    await adminApiManager.cosApi.createCos(cosName, cosDescription, cosNotes);
  
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.ClassOfService);
    await expect(adminPageManager.cosList.Containers.COSListTable, 'COS List table should be visible').toBeVisible();

    await adminPageManager.cosList.searchFor(cosName);
    // The list redraws after the search; poll until it shows only matching rows.
    await expect.poll(async () => {
      const columnCellTexts = await adminPageManager.cosList.getColumnCellsTexts("Cos Name");
      return columnCellTexts.length > 0 && columnCellTexts.every(text => text.includes(cosName.toLowerCase()));
    }, {message: 'COS List should show only COSes matching the search'}).toBe(true);
  });
});

