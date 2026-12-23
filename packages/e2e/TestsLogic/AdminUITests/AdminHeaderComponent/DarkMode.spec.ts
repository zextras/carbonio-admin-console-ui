import {expect, type Page} from '@playwright/test';
import {adminHeaderMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/AdminHeaderMenu';
import {home} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Home/Home';
import {test} from '../../fixtures';

// Key and values of the console's colour-scheme preference
// (packages/ui-shared/src/color-scheme/color-scheme.ts).
const STORAGE_KEY = 'carbonio-admin-color-scheme';
// The header is drawn with --color-gray3-regular: light #e6e9ed, dark #292c2f.
const LIGHT_HEADER = 'rgb(230, 233, 237)';
const DARK_HEADER = 'rgb(41, 44, 47)';

// The colour scheme has no accessible state: it is only visible as style.
function rootColorScheme(page: Page): Promise<string> {
  return page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
}

async function storePreference(page: Page, preference: 'system' | 'light' | 'dark'): Promise<void> {
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [STORAGE_KEY, preference]);
  await page.reload();
  await expect(home(page).title).toBeVisible();
}

test.describe('Admin. Dark mode. @AdminTests', () => {
  test('ATC11-02-01. A stored dark preference renders the console dark from the first paint. @AdminTests', async ({adminPage}) => {
    await adminPage.addInitScript(([key]) => localStorage.setItem(key, 'dark'), [STORAGE_KEY]);
    await adminPage.reload();
    await expect(home(adminPage).title).toBeVisible();

    expect(await rootColorScheme(adminPage)).toBe('dark');
    await expect(adminHeaderMenu(adminPage).banner).toHaveCSS('background-color', DARK_HEADER);
  });

  test('ATC11-02-02. Choosing Light in the colour-scheme menu survives a reload. @AdminTests', async ({adminPage}) => {
    const header = adminHeaderMenu(adminPage);
    await storePreference(adminPage, 'dark');
    await expect(header.banner).toHaveCSS('background-color', DARK_HEADER);

    await expect(header.colorSchemeButton).toHaveAccessibleName('Color scheme: Dark');
    await header.colorSchemeButton.click();
    await header.colorSchemeOption('Light').click();
    await expect(header.banner).toHaveCSS('background-color', LIGHT_HEADER);
    await expect(header.colorSchemeButton).toHaveAccessibleName('Color scheme: Light');

    await adminPage.reload();
    await expect(home(adminPage).title).toBeVisible();
    expect(await rootColorScheme(adminPage)).toBe('light');
    await expect(header.banner).toHaveCSS('background-color', LIGHT_HEADER);
    await header.colorSchemeButton.click();
    await expect(header.colorSchemeOption('Light')).toBeChecked();
  });

  test('ATC11-02-03. The System preference follows a dark operating system. @AdminTests', async ({adminPage}) => {
    await adminPage.emulateMedia({colorScheme: 'dark'});
    await storePreference(adminPage, 'system');

    expect(await rootColorScheme(adminPage)).toBe('light dark');
    await expect(adminHeaderMenu(adminPage).banner).toHaveCSS('background-color', DARK_HEADER);
  });
});
