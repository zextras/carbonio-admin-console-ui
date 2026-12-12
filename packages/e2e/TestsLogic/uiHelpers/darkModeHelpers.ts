import {expect, type Page} from '@playwright/test';
import {notifications} from '../../ApplicationLogic/Application/appData/appConstants';
import {headerMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {settingsTab} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SettingsTab';
import {sideSecondarySettingsMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/Settings/SideSecondarySettingsMenu';
import {sideMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {waitForNotificationWithTextHidden} from '../../ApplicationLogic/Application/ApplicationUILogic/Pages/BaseApplicationPage';
import {expectToStayTrue} from './stableAssertions';

type DarkMode = 'enabled' | 'disabled';

// Dark Reader marks <html> with data-darkreader-scheme="dark" once it applies the dark theme.
// It can apply up to about 2 s after the header renders, and nothing marks the page when it stays off, so
// "disabled" is checked as the attribute staying absent for DARK_THEME_SETTLE_MS after the header renders.
const DARK_THEME_SETTLE_MS = 3000;

export async function expectEndUserDarkTheme(userPage: Page, enabled: boolean): Promise<void> {
  await expect(headerMenu(userPage).mainContainer, 'The end-user app should have rendered').toBeVisible();
  const html = userPage.locator('html');
  if (enabled) {
    await expect(html, 'Dark mode should be enabled').toHaveAttribute('data-darkreader-scheme', 'dark');
    return;
  }
  await expectToStayTrue(
    async () => (await html.getAttribute('data-darkreader-scheme')) !== 'dark',
    'Dark mode should stay disabled',
    DARK_THEME_SETTLE_MS,
  );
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
    await waitForNotificationWithTextHidden(userPage, notifications.editsSaved);
  }
  await userPage.reload();
  await expectEndUserDarkTheme(userPage, mode === 'enabled');
}
