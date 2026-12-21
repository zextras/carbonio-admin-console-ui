import {expect, type Page} from '@playwright/test';
import {headerMenu} from '../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {documentRoot} from '../../ApplicationLogic/Application/ApplicationUILogic/Pages/BaseApplicationPage';

// The end-user shell picks the theme from two responses of the page load: the user's carbonioPrefDarkMode
// (GetInfo) and, only when the user has none, the domain's carbonioWebUiDarkMode (login config); "auto" follows
// the browser (carbonio-shell-ui src/dark-mode/use-dark-reader-result-value.ts, use-dark-mode.ts). The header
// logo is rendered once the shell has chosen (src/shell/shell-header.tsx), and Dark Reader marks <html> with
// data-darkreader-scheme="dark" only some renders later (src/boot/theme-provider.tsx).
// Dark Reader marks the page some renders after the shell's choice: within 200 ms of the logo in the passing
// tests. A known-issue test, whose page stays light (DarkModeOverriddenByUserPreference), passes
// KnownIssueTimeout as markTimeout so as not to wait the default 20 s for the mark.
export async function reloadAndExpectEndUserDarkTheme(userPage: Page, markTimeout?: number): Promise<void> {
  await userPage.reload();
  await expect(headerMenu(userPage).mainLogoImage, 'The end-user app should have chosen its theme').toBeVisible();
  await expect(documentRoot(userPage), 'Dark mode should be enabled').toHaveAttribute(
    'data-darkreader-scheme',
    'dark',
    {timeout: markTimeout},
  );
}

// Nothing marks the page when the theme stays light, so the light theme is checked on the choice itself, from
// the responses this reload received, and then on the page once the logo shows the choice was made.
export async function reloadAndExpectEndUserLightTheme(userPage: Page): Promise<void> {
  const loginConfig = userPage.waitForResponse((response) => response.url().endsWith('/zx/login/v3/config'));
  const info = userPage.waitForResponse((response) => response.url().includes('/service/soap/GetInfoRequest'));
  await userPage.reload();
  const userSetting: string | undefined = (await (await info).json()).Body?.GetInfoResponse?.prefs?._attrs
    ?.carbonioPrefDarkMode;
  const domainDarkMode = Boolean((await (await loginConfig).json()).carbonioWebUiDarkMode);
  const choice = userSetting || (domainDarkMode ? 'enabled' : 'disabled');
  const browserPrefersDark = await userPage.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches);
  expect(
    choice === 'enabled' || (choice === 'auto' && browserPrefersDark),
    `The end-user app should choose a light theme (user setting ${userSetting}, domain dark mode ${domainDarkMode})`,
  ).toBe(false);
  await expect(headerMenu(userPage).mainLogoImage, 'The end-user app should have chosen its theme').toBeVisible();
  await expect(documentRoot(userPage), 'Dark mode should be disabled').not.toHaveAttribute(
    'data-darkreader-scheme',
    'dark',
  );
}
