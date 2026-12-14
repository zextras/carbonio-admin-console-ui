import {expect} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {cosApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/CosApi';
import {cosList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/ClassOfService/COSList';
import {home} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Home/Home';
import {test as base} from '../../fixtures';
import {uniquePrefix} from '../../uniquePrefix';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await expect(home(adminPage).title).toBeVisible();
    await use(adminPage);
  },
});

test.describe('Admin. Class of Service tests. @AdminTests', () => {
  // afterAll deletes every custom COS, so it must run once, after all the tests, and never
  // while COSComponent creates its own (both files hold the custom-cos lock).
  test.describe.configure({mode: 'default', lock: 'custom-cos'});

  test.afterAll(async ({adminPage, server}) => {
    await cosApi(adminPage, server.domain).deleteAllCustomCos();
  });

  test('ATC05-01-01. Verify COS List is visible after clicking on COS List tab @AdminTests @shallow', async ({adminPage}) => {
    await openAdminTab(adminPage, 'classOfService');
    const list = cosList(adminPage);
    await expect(list.cosListTable, 'COS List table should be visible').toBeVisible();
    await expect(list.columnHeader('Cos Name'), 'Cos Name column should be visible').toBeVisible();
    // The Status column was removed when the list became a data table (60d79f654).
    await expect(list.columnHeader('Description'), 'Description column should be visible').toBeVisible();
  });

  test('ATC05-01-02. Verify Search in COS List is working  @AdminTests', async ({adminPage, server}, testInfo) => {
    const cosName = uniquePrefix(testInfo) + ' Autotest COS';
    const cosDescription = uniquePrefix(testInfo) + ' Autotest Description';
    const cosNotes = uniquePrefix(testInfo) + ' Autotest Notes';

    await cosApi(adminPage, server.domain).createCos(cosName, cosDescription, cosNotes);

    await openAdminTab(adminPage, 'classOfService');
    const list = cosList(adminPage);
    await expect(list.cosListTable, 'COS List table should be visible').toBeVisible();

    await list.searchFor(cosName);
    // The list redraws after the search; poll until it shows only matching rows.
    await expect
      .poll(
        async () => {
          const columnCellTexts = await list.getColumnCellsTexts('Cos Name');
          return columnCellTexts.length > 0 && columnCellTexts.every((text) => text.includes(cosName.toLowerCase()));
        },
        {message: 'COS List should show only COSes matching the search'},
      )
      .toBe(true);
  });
});
