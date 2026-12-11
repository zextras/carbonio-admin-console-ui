import {test, BaseTest} from '../../BaseTest';
import {Browser, expect} from '@playwright/test';
import {PageManager} from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager';
import { notifications } from '../../../ApplicationLogic/Application/appData/appConstants';
import {AdminPageManager} from '../../../ApplicationLogic/Admin/AdminUILogic/Pages/AdminPageManager';
import {AdminAPIManager} from '../../../ApplicationLogic/Admin/AdminApiLogic/AdminAPIManager';

test.describe('Admin. Domains Global tests. @AdminTests', async () => {
  let text: string;

  test.beforeEach(async ({adminPageManager}, testInfo) => {
    BaseTest.setAdminSuite.domains();
    text = BaseTest.getUniquePrefix(testInfo) + ' Autotest Text';
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
  });

  test.afterEach(async ({adminPage}) => {
    await adminPage.close();
  });

  async function resetTheme({adminApiManager}: {adminApiManager: AdminAPIManager}) {
    await adminApiManager.resetAPI.ResetGlobalTheme();
    await adminApiManager.resetAPI.ResetDomainTheme();
  };

  // These tests change the global and domain theme and check it in the end-user app,
  // so the theme is reset and the end-user app reloaded around each of them.
  test.describe('White-label theme', {lock: 'white-label'}, () => {
    test.beforeEach(async ({adminApiManager, apiManager, page}) => {
      await resetTheme({adminApiManager});
      await apiManager.settingsTabAPI.SettingsTabAPI(BaseTest.userForLogin.login, 'disabled');
      await page.reload();
    });

    test.afterEach(async ({adminApiManager, apiManager}) => {
      await resetTheme({adminApiManager});
      await apiManager.settingsTabAPI.SettingsTabAPI(BaseTest.userForLogin.login, 'disabled');
    });

    test('ATC02-03-01. Global: Add browser tab title for end-user. New title should be visible on web browser tab. @serial @AdminTests', async ({adminPageManager, page, pageManager}) => {
      test.fail(true, "Title is not applied.")
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.Title, text);
      await page.reload();
      await pageManager.headerMenu.Logos.MainLogo.waitFor();
      await expect(page).toHaveTitle(text);//fails here
      await page.close();
    });

    test('ATC02-03-02. Global: Add copyright information text for end-user. New text should be visible at the bottom of login form. @serial @AdminTests', async ({adminPageManager, page, browser}) => {
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.CopyrightsInformation, text);
      await page.waitForLoadState('domcontentloaded');
      const pageManager = await OpenEndUserLoginPage({browser});
      await expect(pageManager.loginPage.Containers.FormContainer.locator(`"${text}"`), 'New logo should be visible').toBeVisible();
      await pageManager.page.close();
    });

    test('ATC02-03-03. Global: Add light mode logo for end-user Login Page. New logo should be visible. @serial @AdminTests', async ({adminPageManager, page, browser}) => {
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.LightLoginLogo, BaseTest.filePath.AdminLogo);
      await page.waitForLoadState('domcontentloaded');
      const pageManager = await OpenEndUserLoginPage({browser});
      await pageManager.baseApplicationPage.DoReloadIfElementIsHidden(pageManager.loginPage.Containers.FormContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`));
      await expect(pageManager.loginPage.Containers.FormContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`), 'New logo should be visible').toBeVisible();
      await pageManager.page.close();
    });

    test('ATC02-03-04. Global: Add light mode logo for end-user WebApp. New logo should be visible. @serial @AdminTests', async ({adminPageManager, page, pageManager}) => {
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.LightWebAppLogo, BaseTest.filePath.AdminLogo);
      await page.reload();
      await page.waitForLoadState("domcontentloaded");
      await pageManager.baseApplicationPage.DoReloadIfElementIsHidden(pageManager.headerMenu.Containers.MainContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`));
      await expect(pageManager.headerMenu.Containers.MainContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`), 'New logo should be visible').toBeAttached();
    });

    test('ATC02-03-06. Global: Add dark mode logo for end-user WebApp. Dark mode should be enabled. @AdminTests', async ({adminPageManager, pageManager}) => {
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.DarkWebAppLogo, BaseTest.filePath.AdminLogo);
      await setEndUserDarkModeViaSettings(pageManager, 'enabled');
      await setEndUserDarkModeViaSettings(pageManager, 'disabled');
    });

    test('ATC02-03-07. Global: Add light mode background for end-user Login Page. New background should be visible. @serial @AdminTests', async ({adminPageManager, page, browser}) => {
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.LightLoginBackground, BaseTest.filePath.AdminBackground);
      await page.waitForLoadState('domcontentloaded');
      const pageManager = await OpenEndUserLoginPage({browser});
      await expect(pageManager.loginPage.Containers.MainContainer, "New background should be visible").toHaveCSS("background-image", `url(\"${BaseTest.filePath.AdminBackground}\")`);
      await pageManager.page.close();
    });

    test('ATC02-03-09. Global: Enable a dark mode. Dark mode should be visible. @serial @AdminTests', async ({adminPageManager, page}) => {
      BaseTest.doubleTimeout();
      test.fail(true, 'Issue #59');
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.DarkModeEnabled);
      await page.reload();
      await expect(page.locator('[data-darkreader-mode]'), 'Dark mode should be visible').toBeVisible();
      await page.close();
    });

    test('ATC02-03-10. Global: Disable a dark mode. Dark mode should not be visible. @serial @AdminTests', async ({adminPageManager, page}) => {
      BaseTest.doubleTimeout();
      await SetGlobalTheme({adminPageManager}, adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.DarkModeDisabled);
      await page.reload();
      await expect(page.locator('[data-darkreader-mode]'), 'Dark mode should not be visible').not.toBeVisible();
    });

    test('AT02-03-11. Set color in "Primary Color for Light Mode" and due to arrow button inherit value from global to local domain. @AdminTests', async ({adminPageManager}) => {
      const globalColorLightMode = '#006677';
      const domailColorLightMode = '#006688';
      await adminPageManager.domainsSideMenu.List.Global.WhitelabelSetting.click();
      await adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.PrimaryColorForLightMode(globalColorLightMode);
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Details.WhitelabelSetting.click();
      //to wait until rerendering happened and field trully have a value to override
      await expect(adminPageManager.domainsDetailsWhitelabelSettings.Textboxes.PrimaryColorForLightMode).toHaveValue(globalColorLightMode);
      await adminPageManager.domainsDetailsWhitelabelSettings.Textboxes.PrimaryColorForLightMode.fill(domailColorLightMode);
      await adminPageManager.domainsDetailsWhitelabelSettings.Buttons.RefreshColorNumber.click();
      await expect(adminPageManager.domainsDetailsWhitelabelSettings.Textboxes.PrimaryColorForLightMode).toHaveValue(globalColorLightMode);
    });
  });

  test('ATC02-03-12. Quarantine. Verify header title should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Quarantine.click();
    await expect(adminPageManager.domainsQuarantine.Elements.Title, 'Quarantine header title should be visible').toBeVisible();
  });

  test('ATC02-03-13. Quarantine. Verify action buttons should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Quarantine.click();
    await expect(adminPageManager.domainsQuarantine.Buttons.DeleteAndRecreateQuarantineAccount, 'Delete and Re-create button should be visible').toBeVisible();
    await expect(adminPageManager.domainsQuarantine.Buttons.RefreshList, 'Refresh list button should be visible').toBeVisible();
  });

  test('ATC02-03-14. Quarantine. Verify inputs are not empty by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Quarantine.click();
    await adminPageManager.domainsQuarantine.checkInputsNotEmpty();
  });

  test('ATC02-03-15. Quarantine. Verify Messages table should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Quarantine.click();
    await expect(adminPageManager.domainsQuarantine.Tables.MessagesTable, 'Messages table should be visible').toBeVisible();
  });

  test('ATC02-03-16. ActiveSync. Verify header titles should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.ActiveSync.click();
    await expect(adminPageManager.domainsActiveSync.Elements.Title, 'ActiveSync header title should be visible').toBeVisible();
    await expect(adminPageManager.domainsActiveSync.Elements.MobileDosProtectionTitle, 'Mobile DOS Protection header title should be visible').toBeVisible();
  });

  test('ATC02-03-17. ActiveSync. Verify action buttons should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.ActiveSync.click();
    await expect(adminPageManager.domainsActiveSync.Buttons.RestartJail, 'RESTART JAIL button should be visible').toBeVisible();
    await expect(adminPageManager.domainsActiveSync.Buttons.PurgeActiveSync, 'PURGE ACTIVESYNC button should be visible').toBeVisible();
  });

  test('ATC02-03-18. ActiveSync. Verify Mobile DOS Protection toggle default state @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.ActiveSync.click();
    await adminPageManager.domainsActiveSync.isToggleDisable(adminPageManager.domainsActiveSync.Toggles.EnableMobileDosProtectionService);
  });

  test('ATC02-03-19. ActiveSync. Verify inputs are not empty by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.ActiveSync.click();
    await adminPageManager.domainsActiveSync.checkInputsNotEmpty();
  });

  test('ATC02-03-20. 2-Factor-Authentication. Verify header titles should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.TwoFactorAuthentication.click();
    await expect(adminPageManager.domainsTwoFactorAuthentication.Elements.Title, '2-Factor-Authentication header title should be visible').toBeVisible();
    await expect(adminPageManager.domainsTwoFactorAuthentication.Elements.ConfigurationTitle, 'Configuration header title should be visible').toBeVisible();
  });

  test('ATC02-03-21. 2-Factor-Authentication. Verify action button should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.TwoFactorAuthentication.click();
    await expect(adminPageManager.domainsTwoFactorAuthentication.Buttons.ApplyToAllServices, 'Apply to all services button should be visible').toBeVisible();
  });

  test('ATC02-03-22. 2-Factor-Authentication. Verify all services list items should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.TwoFactorAuthentication.click();
    await adminPageManager.domainsTwoFactorAuthentication.checkAllServicesVisible();
  });

  test('ATC02-03-23. 2-Factor-Authentication. Verify configuration input should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.TwoFactorAuthentication.click();
    await expect(adminPageManager.domainsTwoFactorAuthentication.Inputs.GlobalTrustedNetworks, 'Global Trusted Networks input should be visible').toBeVisible();
  });
  
  test('ATC02-03-24. Services. Verify header title and service description should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Services.click();
    await expect(adminPageManager.domainsServices.Elements.Title, 'Services header title should be visible').toBeVisible();
    await expect(adminPageManager.domainsServices.Elements.ServiceDescription, 'Service description should be visible').toBeVisible();
    await expect(adminPageManager.domainsServices.Elements.PortInfo, 'Port information should be visible').toBeVisible();
  });

  test('ATC02-03-25. Services. Verify LDAP address book status is running by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Services.click();
    await adminPageManager.domainsServices.checkServiceIsRunning();
  });

  test('ATC02-03-26. Services. Verify action button STOP SERVICE should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Services.click();
    await expect(adminPageManager.domainsServices.Buttons.StopService, 'STOP SERVICE button should be visible').toBeVisible();
  });

  test('ATC02-03-27. Settings. Verify header title should be visible @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Settings.click();
    await expect(adminPageManager.domainsSettings.Elements.Title, 'Settings header title should be visible').toBeVisible();
  });

  test('ATC02-03-28. Settings. Verify inputs are not empty by default @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Settings.click();
    await adminPageManager.domainsSettings.checkInputsNotEmpty();
  });

  test('ATC02-03-29. Settings. Verify toggles default state @AdminTests', async ({adminPageManager}) => {
    await adminPageManager.domainsSideMenu.List.Global.Settings.click();
    await adminPageManager.domainsSettings.checkDefaultToggleStates();
  });
});

  async function SetGlobalTheme({adminPageManager}: {adminPageManager: AdminPageManager}, themeOption: (value?: string) => Promise<void>, value?: string) {
    await adminPageManager.domainsSideMenu.List.Global.WhitelabelSetting.click();
    await adminPageManager.domainsGlobalWhitelabelSettings.Tabs.EndUser.click();
    if (themeOption === adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.DarkWebAppLogo ||
      themeOption === adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.DarkLoginLogo ||
      themeOption === adminPageManager.domainsGlobalWhitelabelSettings.SetThemeOption.DarkLoginBackground) {
      await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
      await adminPageManager.domainsSideMenu.List.Details.WhitelabelSetting.click();
      await adminPageManager.domainsDetailsWhitelabelSettings.Tabs.EndUser.click();
      await adminPageManager.domainsDetailsWhitelabelSettings.Dropdowns.DarkMode.click();
      await adminPageManager.domainsDetailsWhitelabelSettings.DarkModeOptions.Enabled.click();
      await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsDetailsWhitelabelSettings.Buttons.Save, notifications.changeSaved);
      await adminPageManager.domainsSideMenu.List.Global.WhitelabelSetting.click();
      await adminPageManager.domainsGlobalWhitelabelSettings.Tabs.EndUser.click();
    }
    await themeOption(value);
  };

  async function setEndUserDarkModeViaSettings(pageManager: PageManager, mode: 'enabled' | 'disabled') {
    const themeOption = mode === 'enabled'
      ? pageManager.settingsTab.DropdownsFields.ApperanseThemeOptionsDarkModeFields.Enabled
      : pageManager.settingsTab.DropdownsFields.ApperanseThemeOptionsDarkModeFields.Disabled;
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.Settings);
    await pageManager.sideSecondarySettingsMenu.OpenSecondaryMenuTab(pageManager.sideSecondarySettingsMenu.Tabs.GeneralSettings);
    await pageManager.settingsTab.Dropdowns.ApperanseThemeOptionsDarkMode.click();
    await themeOption.click();
    if (await pageManager.settingsTab.Buttons.Save.isEnabled()) {
      await pageManager.settingsTab.Buttons.Save.click();
      await pageManager.baseApplicationPage.WaitForNotificationWithTextHiding(notifications.editsSaved);
    }
    await pageManager.page.reload();
    await expect(pageManager.headerMenu.Containers.MainContainer).toBeVisible();
    await expectEndUserDarkTheme(pageManager, mode === 'enabled');
  }

  async function expectEndUserDarkTheme(pageManager: PageManager, enabled: boolean) {
    const html = pageManager.page.locator('html');
    if (enabled) {
      await expect(html, 'Dark mode should be enabled').toHaveAttribute('data-darkreader-scheme', 'dark');
    } else {
      await expect(html, 'Dark mode should be disabled').not.toHaveAttribute('data-darkreader-scheme', 'dark');
    }
  }
  
  async function OpenEndUserLoginPage({browser}: {browser: Browser}) {
    const page = await browser.newPage();
    await page.goto('/');
    return new PageManager(page);
  };