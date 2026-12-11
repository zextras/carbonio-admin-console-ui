import {expect} from '@playwright/test';
import {adminHeaderMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/AdminHeaderMenu';
import {home} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Home/Home';
import {smokeSuite} from '../../allure';
import {test as base} from '../../fixtures';

// The adminPage fixture has already opened the console. Opening it again at the bare address
// made the console redirect and re-render while a test had a header menu open, closing it.
const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await expect(home(adminPage).title).toBeVisible();
    await use(adminPage);
  },
});

test.describe('Admin. Header tests. @AdminTests', () => {
  test('ATC11-01-01. Verify Create button is visible in Admin Header. @smoke @AdminTests', async ({adminPage}) => {
    smokeSuite();
    await expect(adminHeaderMenu(adminPage).createButton, 'Create button should be visible').toBeVisible();
  });

  test('ATC11-01-02. Verify Account Menu button is visible in Admin Header. @smoke @AdminTests', async ({adminPage}) => {
    smokeSuite();
    await expect(adminHeaderMenu(adminPage).accountMenuButton, 'Account Menu button should be visible').toBeVisible();
  });

  test('ATC11-01-03. Verify Create dropdown menu is visible when clicking on Create button. @AdminTests', async ({adminPage}) => {
    const header = adminHeaderMenu(adminPage);
    await header.createButton.click();
    await expect(header.createMenu, 'Create dropdown menu should be visible').toBeVisible();
  });

  test('ATC11-01-04. Verify Create New Domain and Create New COS options are visible in Create dropdown menu. @AdminTests', async ({adminPage}) => {
    const header = adminHeaderMenu(adminPage);
    await header.createButton.click();
    await expect(header.createMenuNewDomain, 'Create New Domain option should be visible').toBeVisible();
    await expect(header.createMenuNewCos, 'Create New COS option should be visible').toBeVisible();
  });

  test('ATC11-01-05. Verify Account Menu dropdown opens when clicked. @AdminTests', async ({adminPage}) => {
    const header = adminHeaderMenu(adminPage);
    await header.accountMenuButton.click();
    await expect(header.accountMenu, 'Account Menu dropdown should be visible').toBeVisible();
  });

  test('ATC11-01-06. Verify Account Menu dropdown contains Logout options. @AdminTests', async ({adminPage}) => {
    const header = adminHeaderMenu(adminPage);
    await header.accountMenuButton.click();
    await expect(header.accountMenuLogout, 'Logout option should be visible').toBeVisible();
  });
});
