import {type Locator, type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import {notifications} from '../../../../Application/appData/appConstants';
import {domainsSideMenu} from './DomainsSideMenu';

export type GlobalThemeOption =
  | 'darkModeEnabled'
  | 'darkModeDisabled'
  | 'title'
  | 'copyrightsInformation'
  | 'lightLoginLogo'
  | 'lightWebAppLogo'
  | 'darkWebAppLogo'
  | 'lightLoginBackground'
  | 'primaryColorForLightMode';

// To disable dark mode, dark mode must be on first: the caller enables it over SOAP
// (resetApi(page, domain).enableGlobalDarkMode()) before calling, and reloads the console because the form
// must start from it (the console keeps the theme it loaded with the page). The dark-mode logo needs the
// domain's dark mode instead (enableDomainDarkMode). Doing either here with a first save made the second,
// identical "change saved" snackbar wait 5 s for the first one to go.
export async function setGlobalTheme(page: Page, option: GlobalThemeOption, value?: string): Promise<void> {
  const menu = domainsSideMenu(page);
  const globalWhitelabel = domainsGlobalWhitelabelSettings(page);
  await menu.globalWhitelabelSettingItem.click();
  await globalWhitelabel.endUserTab.click();
  const setters: Record<GlobalThemeOption, (val?: string) => Promise<void>> = {
    darkModeEnabled: globalWhitelabel.setDarkModeEnabled,
    darkModeDisabled: globalWhitelabel.setDarkModeDisabled,
    title: globalWhitelabel.setTitle,
    copyrightsInformation: globalWhitelabel.setCopyrightsInformation,
    lightLoginLogo: globalWhitelabel.setLightLoginLogo,
    lightWebAppLogo: globalWhitelabel.setLightWebAppLogo,
    darkWebAppLogo: globalWhitelabel.setDarkWebAppLogo,
    lightLoginBackground: globalWhitelabel.setLightLoginBackground,
    primaryColorForLightMode: globalWhitelabel.setPrimaryColorForLightMode,
  };
  await setters[option](value);
}

export function domainsGlobalWhitelabelSettings(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const endUserTab = page.getByRole('tab', {name: 'END USER', exact: true});

  const titleInput = page.getByRole('textbox', {name: 'Title', exact: true});
  const copyrightsInformationInput = page.getByRole('textbox', {name: 'Copyrights information', exact: true});
  const lightLoginLogoInput = page.getByRole('textbox', {name: 'Light Mode Logo for Login Page', exact: true});
  const lightWebAppLogoInput = page.getByRole('textbox', {name: 'Light Mode Logo for WebApp', exact: true});
  const darkWebAppLogoInput = page.getByRole('textbox', {name: 'Dark Mode Logo for WebApp', exact: true});
  const lightLoginBackgroundInput = page.getByRole('textbox', {name: 'Light Mode Background Login Page', exact: true});
  const primaryColorForLightModeInput = page.getByRole('textbox', {name: 'Primary Color for Light Mode', exact: true});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  const darkModeDropdown = page.getByRole('button', {name: 'Dark Mode', exact: true});

  const enabledOption = dropdownContainer.getByRole('option', {name: 'Enabled', exact: true});
  const disabledOption = dropdownContainer.getByRole('option', {name: 'Disabled', exact: true});

  const setDarkModeEnabled = async () => await setTheme(enabledOption);
  const setDarkModeDisabled = async () => await setTheme(disabledOption);
  const setTitle = async (value?: string) => await setTheme(titleInput, value);
  const setCopyrightsInformation = async (value?: string) => await setTheme(copyrightsInformationInput, value);
  const setLightLoginLogo = async (value?: string) => await setTheme(lightLoginLogoInput, value);
  const setLightWebAppLogo = async (value?: string) => await setTheme(lightWebAppLogoInput, value);
  const setDarkWebAppLogo = async (value?: string) => await setTheme(darkWebAppLogoInput, value);
  const setLightLoginBackground = async (value?: string) => await setTheme(lightLoginBackgroundInput, value);
  const setPrimaryColorForLightMode = async (value?: string) => await setTheme(primaryColorForLightModeInput, value);

  async function setTheme(option: Locator, value?: string) {
    if (!value) {
      await darkModeDropdown.click();
      await option.click();
    } else {
      await option.scrollIntoViewIfNeeded();
      await option.clear();
      await option.fill(value);
    }
    await clickAndAwaitNotification(page, saveButton, notifications.changeSaved);
  }

  return {
    endUserTab,
    setDarkModeEnabled,
    setDarkModeDisabled,
    setTitle,
    setCopyrightsInformation,
    setLightLoginLogo,
    setLightWebAppLogo,
    setDarkWebAppLogo,
    setLightLoginBackground,
    setPrimaryColorForLightMode,
  };
}
