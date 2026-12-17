import {expect, type Page} from '@playwright/test';
import {openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {resetApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/ResetAPI';
import {domainsActiveSync} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsActiveSync';
import {domainsDetailsWhitelabelSettings} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsDetailsWhitelabelSettings';
import {
  domainsGlobalWhitelabelSettings,
  setGlobalTheme,
} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsGlobalWhitelabelSettings';
import {domainsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsList';
import {domainsQuarantine} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsQuarantine';
import {domainsServices} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsServices';
import {domainsSettings} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSettings';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsTwoFactorAuthentication} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsTwoFactorAuthentication';
import {settingsTabApi} from '../../../ApplicationLogic/Application/ApplicationAPILogic/Settings/SettingsTabAPI';
import {headerMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {reloadIfHidden} from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/BaseApplicationPage';
import {loginPage, openEndUserLoginPage} from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/LoginPage';
import {test as base} from '../../fixtures';
import {reloadAndExpectEndUserDarkTheme, setEndUserDarkModeViaSettings} from '../../uiHelpers/darkModeHelpers';
import {uniquePrefix} from '../../uniquePrefix';
import {DarkModeOverriddenByUserPreference} from '../knownIssues';

const test = base.extend({
  adminPage: async ({adminPage}, use) => {
    await openAdminTab(adminPage, 'domains');
    await domainsList(adminPage).waitUntilOpen();
    await use(adminPage);
  },
});

async function resetTheme(adminPage: Page, domain: string): Promise<void> {
  const api = resetApi(adminPage, domain);
  await api.resetGlobalTheme();
  await api.resetDomainTheme();
}

test.describe('Admin. Domains Global tests. @AdminTests', () => {
  let text: string;

  test.beforeEach(({}, testInfo) => {
    text = uniquePrefix(testInfo) + ' Autotest Text';
  });

  // These tests change the global and domain theme and check it in the end-user app,
  // so the theme is reset and the end-user app reloaded around each of them.
  test.describe('White-label theme', {lock: 'white-label'}, () => {
    test.beforeEach(async ({adminPage, userPage, server, accounts}) => {
      await resetTheme(adminPage, server.domain);
      await settingsTabApi(userPage).settingsTabApi(accounts.user.login, 'disabled');
      await userPage.reload();
    });

    test.afterEach(async ({adminPage, userPage, server, accounts}) => {
      await resetTheme(adminPage, server.domain);
      await settingsTabApi(userPage).settingsTabApi(accounts.user.login, 'disabled');
    });

    test('ATC02-03-01. Global: Add browser tab title for end-user. New title should be visible on web browser tab. @AdminTests', async ({
      adminPage,
      userPage,
    }) => {
      test.setTimeout(400_000);
      await setGlobalTheme(adminPage, 'title', text);
      await userPage.reload();
      await headerMenu(userPage).mainLogo.waitFor();
      await expect(userPage).toHaveTitle(text);
    });

    test('ATC02-03-02. Global: Add copyright information text for end-user. New text should be visible at the bottom of login form. @AdminTests', async ({
      adminPage,
      userPage,
      browser,
    }) => {
      test.setTimeout(400_000);
      await setGlobalTheme(adminPage, 'copyrightsInformation', text);
      await userPage.waitForLoadState('domcontentloaded');
      const endUserLogin = await openEndUserLoginPage(browser);
      await expect(
        loginPage(endUserLogin).formText(text),
        'New copyright text should be visible',
      ).toBeVisible();
      await endUserLogin.close();
    });

    test('ATC02-03-03. Global: Add light mode logo for end-user Login Page. New logo should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      browser,
      server,
    }) => {
      test.setTimeout(400_000);
      await setGlobalTheme(adminPage, 'lightLoginLogo', server.adminLogoUrl);
      await userPage.waitForLoadState('domcontentloaded');
      const endUserLogin = await openEndUserLoginPage(browser);
      const logo = loginPage(endUserLogin).formLogo(server.adminLogoUrl);
      await reloadIfHidden(endUserLogin, logo);
      await expect(logo, 'New logo should be visible').toBeVisible();
      await endUserLogin.close();
    });

    test('ATC02-03-04. Global: Add light mode logo for end-user WebApp. New logo should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      server,
    }) => {
      test.setTimeout(400_000);
      await setGlobalTheme(adminPage, 'lightWebAppLogo', server.adminLogoUrl);
      await userPage.reload();
      await userPage.waitForLoadState('domcontentloaded');
      const logo = headerMenu(userPage).logo(server.adminLogoUrl);
      await reloadIfHidden(userPage, logo);
      await expect(logo, 'New logo should be visible').toBeVisible();
    });

    test('ATC02-03-06. Global: Add dark mode logo for end-user WebApp. Dark mode should be enabled. @AdminTests', async ({
      adminPage,
      userPage,
      server,
    }) => {
      test.setTimeout(400_000);
      // The dark-mode logo is set on the global theme, and needs the domain's dark mode to be seen in.
      await resetApi(adminPage, server.domain).enableDomainDarkMode();
      await setGlobalTheme(adminPage, 'darkWebAppLogo', server.adminLogoUrl);
      await setEndUserDarkModeViaSettings(userPage, 'enabled');
      await expect(
        headerMenu(userPage).logo(server.adminLogoUrl),
        'The dark mode logo should be visible in dark mode',
      ).toBeVisible();
    });

    test('ATC02-03-07. Global: Add light mode background for end-user Login Page. New background should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      browser,
      server,
    }) => {
      test.setTimeout(400_000);
      await setGlobalTheme(adminPage, 'lightLoginBackground', server.adminBackgroundUrl);
      await userPage.waitForLoadState('domcontentloaded');
      const endUserLogin = await openEndUserLoginPage(browser);
      await expect(
        loginPage(endUserLogin).mainContainer,
        'New background should be visible',
      ).toHaveCSS('background-image', `url("${server.adminBackgroundUrl}")`);
      await endUserLogin.close();
    });

    test('ATC02-03-09. Global: Enable a dark mode. Dark mode should be visible. @AdminTests', async ({
      adminPage,
      userPage,
    }) => {
      test.setTimeout(400_000);
      test.fail(true, DarkModeOverriddenByUserPreference);
      await setGlobalTheme(adminPage, 'darkModeEnabled');
      await reloadAndExpectEndUserDarkTheme(userPage, true);
    });

    test('ATC02-03-10. Global: Disable a dark mode. Dark mode should not be visible. @AdminTests', async ({
      adminPage,
      userPage,
      server,
    }) => {
      test.setTimeout(400_000);
      await resetApi(adminPage, server.domain).enableGlobalDarkMode();
      // The console keeps the theme it loaded with the page: reload, so the form starts from dark mode on.
      await adminPage.reload();
      await setGlobalTheme(adminPage, 'darkModeDisabled');
      await reloadAndExpectEndUserDarkTheme(userPage, false);
    });

    test('AT02-03-11. Set color in "Primary Color for Light Mode" and due to arrow button inherit value from global to local domain. @AdminTests', async ({
      adminPage,
      server,
    }) => {
      const globalColorLightMode = '#006677';
      const domainColorLightMode = '#006688';
      const menu = domainsSideMenu(adminPage);
      await menu.globalWhitelabelSettingItem.click();
      await domainsGlobalWhitelabelSettings(adminPage).setPrimaryColorForLightMode(globalColorLightMode);
      await menu.selectDomain(server.domain);
      await menu.detailsWhitelabelSettingItem.click();
      const details = domainsDetailsWhitelabelSettings(adminPage);
      // to wait until rerendering happened and field truly have a value to override
      await expect(details.primaryColorForLightModeInput).toHaveValue(globalColorLightMode);
      await details.primaryColorForLightModeInput.fill(domainColorLightMode);
      await details.refreshColorNumberButton.click();
      await expect(details.primaryColorForLightModeInput).toHaveValue(globalColorLightMode);
    });
  });

  test('ATC02-03-12. Quarantine. Verify header title should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).quarantineItem.click();
    await expect(domainsQuarantine(adminPage).title, 'Quarantine header title should be visible').toBeVisible();
  });

  test('ATC02-03-13. Quarantine. Verify action buttons should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).quarantineItem.click();
    const quarantine = domainsQuarantine(adminPage);
    await expect(
      quarantine.deleteAndRecreateQuarantineAccountButton,
      'Delete and Re-create button should be visible',
    ).toBeVisible();
    await expect(quarantine.refreshListButton, 'Refresh list button should be visible').toBeVisible();
  });

  test('ATC02-03-14. Quarantine. Verify inputs are not empty by default @AdminTests @shallow', async ({adminPage, server}) => {
    const quarantineAccount = await baseAdminApi(adminPage, server.domain).getConfigValue('zimbraAmavisQuarantineAccount');
    expect(quarantineAccount, 'setupEnvironment should have configured a quarantine account').not.toBe('');
    await domainsSideMenu(adminPage).quarantineItem.click();
    await domainsQuarantine(adminPage).checkInputsNotEmpty(quarantineAccount);
  });

  test('ATC02-03-15. Quarantine. Verify Messages table should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).quarantineItem.click();
    await expect(domainsQuarantine(adminPage).messagesTable, 'Messages table should be visible').toBeVisible();
  });

  test('ATC02-03-16. ActiveSync. Verify header titles should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).globalActiveSyncItem.click();
    const activeSync = domainsActiveSync(adminPage);
    await expect(activeSync.title, 'ActiveSync header title should be visible').toBeVisible();
    await expect(
      activeSync.mobileDosProtectionTitle,
      'Mobile DOS Protection header title should be visible',
    ).toBeVisible();
  });

  test('ATC02-03-17. ActiveSync. Verify action buttons should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).globalActiveSyncItem.click();
    const activeSync = domainsActiveSync(adminPage);
    await expect(activeSync.restartJailButton, 'RESTART JAIL button should be visible').toBeVisible();
    await expect(activeSync.purgeActiveSyncButton, 'PURGE ACTIVESYNC button should be visible').toBeVisible();
  });

  test('ATC02-03-18. ActiveSync. Verify Mobile DOS Protection toggle default state @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).globalActiveSyncItem.click();
    const activeSync = domainsActiveSync(adminPage);
    await activeSync.expectToggleDisabled(activeSync.enableMobileDosProtectionServiceSwitch);
  });

  test('ATC02-03-19. ActiveSync. Verify inputs are not empty by default @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).globalActiveSyncItem.click();
    await domainsActiveSync(adminPage).checkInputsNotEmpty();
  });

  test('ATC02-03-20. 2-Factor-Authentication. Verify header titles should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).twoFactorAuthenticationItem.click();
    const twoFa = domainsTwoFactorAuthentication(adminPage);
    await expect(twoFa.title, '2-Factor-Authentication header title should be visible').toBeVisible();
    await expect(twoFa.configurationTitle, 'Configuration header title should be visible').toBeVisible();
  });

  test('ATC02-03-21. 2-Factor-Authentication. Verify action button should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).twoFactorAuthenticationItem.click();
    await expect(
      domainsTwoFactorAuthentication(adminPage).applyToAllServicesButton,
      'Apply to all services button should be visible',
    ).toBeVisible();
  });

  test('ATC02-03-22. 2-Factor-Authentication. Verify all services list items should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).twoFactorAuthenticationItem.click();
    await domainsTwoFactorAuthentication(adminPage).checkAllServicesVisible();
  });

  test('ATC02-03-23. 2-Factor-Authentication. Verify configuration input should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).twoFactorAuthenticationItem.click();
    await expect(
      domainsTwoFactorAuthentication(adminPage).globalTrustedNetworksInput,
      'Global Trusted Networks input should be visible',
    ).toBeVisible();
  });

  test('ATC02-03-24. Services. Verify header title and service description should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).servicesItem.click();
    const services = domainsServices(adminPage);
    await expect(services.title, 'Services header title should be visible').toBeVisible();
    await expect(services.serviceDescription, 'Service description should be visible').toBeVisible();
    await expect(services.portInfo, 'Port information should be visible').toBeVisible();
  });

  test('ATC02-03-25. Services. Verify LDAP address book status is running by default @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).servicesItem.click();
    await domainsServices(adminPage).checkServiceIsRunning();
  });

  test('ATC02-03-26. Services. Verify action button STOP SERVICE should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).servicesItem.click();
    await expect(domainsServices(adminPage).stopServiceButton, 'STOP SERVICE button should be visible').toBeVisible();
  });

  test('ATC02-03-27. Settings. Verify header title should be visible @AdminTests @shallow', async ({adminPage, server}) => {
    await domainsSideMenu(adminPage).settingsItem.click();
    await expect(domainsSettings(adminPage, server.domain).title, 'Settings header title should be visible').toBeVisible();
  });

  test('ATC02-03-28. Settings. Verify inputs are not empty by default @AdminTests @shallow', async ({adminPage, server}) => {
    await domainsSideMenu(adminPage).settingsItem.click();
    await domainsSettings(adminPage, server.domain).checkInputsNotEmpty();
  });

  test('ATC02-03-29. Settings. Verify toggles default state @AdminTests @shallow', async ({adminPage, server}) => {
    await domainsSideMenu(adminPage).settingsItem.click();
    await domainsSettings(adminPage, server.domain).checkDefaultToggleStates();
  });
});
