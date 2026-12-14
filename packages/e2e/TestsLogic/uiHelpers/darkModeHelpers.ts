import {expect, type Page} from '@playwright/test';
import {notifications} from '../../ApplicationLogic/Application/appData/appConstants';
import {headerMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {settingsTab} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SettingsTab';
import {sideSecondarySettingsMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SideSecondarySettingsMenu';
import {sideMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {documentRoot, waitForNotificationWithText} from '../../ApplicationLogic/Application/ApplicationUILogic/Pages/BaseApplicationPage';

type DarkMode = 'enabled' | 'disabled';

// The end-user shell picks the theme from two responses of the page load: the user's carbonioPrefDarkMode
// (GetInfo) and, only when the user has none, the domain's carbonioWebUiDarkMode (login config); "auto" follows
// the browser (carbonio-shell-ui src/dark-mode/use-dark-reader-result-value.ts, use-dark-mode.ts). The header
// logo is rendered once the shell has chosen (src/shell/shell-header.tsx), and Dark Reader marks <html> with
// data-darkreader-scheme="dark" only some renders later (src/boot/theme-provider.tsx). Nothing marks the page
// when the theme stays light, so "disabled" is checked on the choice itself, from the responses this reload
// received, and then on the page once the logo shows the choice was made.
export async function reloadAndExpectEndUserDarkTheme(userPage: Page, enabled: boolean): Promise<void> {
  const loginConfig = userPage.waitForResponse((response) => response.url().endsWith('/zx/login/v3/config'));
  const info = userPage.waitForResponse((response) => response.url().includes('/service/soap/GetInfoRequest'));
  await userPage.reload();
  const userSetting: string | undefined = (await (await info).json()).Body?.GetInfoResponse?.prefs?._attrs
    ?.carbonioPrefDarkMode;
  const domainDarkMode = Boolean((await (await loginConfig).json()).carbonioWebUiDarkMode);
  const html = documentRoot(userPage);
  if (enabled) {
    await expect(headerMenu(userPage).mainLogoImage, 'The end-user app should have chosen its theme').toBeVisible();
    // Dark Reader marks the page some renders after the shell's choice (above), so a page that stays light, the
    // known failure DarkModeOverriddenByUserPreference, is read 3 s later and not after the default 20 s.
    await expect(html, 'Dark mode should be enabled').toHaveAttribute('data-darkreader-scheme', 'dark', {
      timeout: 3_000,
    });
    return;
  }

  const choice = userSetting || (domainDarkMode ? 'enabled' : 'disabled');
  const browserPrefersDark = await userPage.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  expect(
    choice === 'enabled' || (choice === 'auto' && browserPrefersDark),
    `The end-user app should choose a light theme (user setting ${userSetting}, domain dark mode ${domainDarkMode})`,
  ).toBe(false);
  await expect(
    headerMenu(userPage).mainLogoImage,
    'The end-user app should have chosen its theme',
  ).toBeVisible();
  await expect(html, 'Dark mode should be disabled').not.toHaveAttribute('data-darkreader-scheme', 'dark');
}

export async function setEndUserDarkModeViaSettings(userPage: Page, mode: DarkMode): Promise<void> {
  const settings = settingsTab(userPage);
  const themeOption = mode === 'enabled' ? settings.darkModeEnabledOption : settings.darkModeDisabledOption;
  const nav = sideMenu(userPage);
  await nav.openMenuTab(nav.settingsTab);
  const settingsNav = sideSecondarySettingsMenu(userPage);
  await settingsNav.openSecondaryMenuTab(settingsNav.generalSettingsTab);
  await settings.darkModeDropdown.click();
  await themeOption.click();
  if (await settings.saveButton.isEnabled()) {
    await settings.saveButton.click();
    // The snackbar shows when the preference is saved; the reload below reads it back. Waiting for the
    // snackbar to go as well cost 3 s and added nothing.
    await waitForNotificationWithText(userPage, notifications.editsSaved);
  }
  await reloadAndExpectEndUserDarkTheme(userPage, mode === 'enabled');
}
