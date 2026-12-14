import {type Locator, type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import {notifications} from '../../../../Application/appData/appConstants';
import {domainsDetailsWhitelabelSettings} from './DomainsDetailsWhitelabelSettings';
import {domainsSideMenu} from './DomainsSideMenu';

export type GlobalThemeOption =
  | 'darkModeEnabled'
  | 'darkModeDisabled'
  | 'title'
  | 'copyrightsInformation'
  | 'lightLoginLogo'
  | 'lightWebAppLogo'
  | 'darkLoginLogo'
  | 'darkWebAppLogo'
  | 'lightLoginBackground'
  | 'darkLoginBackground'
  | 'primaryColorForLightMode';

export async function setGlobalTheme(
  page: Page,
  domain: string,
  option: GlobalThemeOption,
  value?: string,
): Promise<void> {
  const menu = domainsSideMenu(page);
  const globalWhitelabel = domainsGlobalWhitelabelSettings(page);
  await menu.globalWhitelabelSettingItem.click();
  await globalWhitelabel.endUserTab.click();
  if (option === 'darkWebAppLogo' || option === 'darkLoginLogo' || option === 'darkLoginBackground') {
    await menu.selectDomain(domain);
    await menu.detailsWhitelabelSettingItem.click();
    const detailsWhitelabel = domainsDetailsWhitelabelSettings(page);
    await detailsWhitelabel.endUserTab.click();
    await detailsWhitelabel.darkModeDropdown.click();
    await detailsWhitelabel.enabledOption.click();
    await clickAndAwaitNotification(page, detailsWhitelabel.saveButton, notifications.changeSaved);
    await menu.globalWhitelabelSettingItem.click();
    await globalWhitelabel.endUserTab.click();
  }
  const setters: Record<GlobalThemeOption, (val?: string) => Promise<void>> = {
    darkModeEnabled: globalWhitelabel.setDarkModeEnabled,
    darkModeDisabled: globalWhitelabel.setDarkModeDisabled,
    title: globalWhitelabel.setTitle,
    copyrightsInformation: globalWhitelabel.setCopyrightsInformation,
    lightLoginLogo: globalWhitelabel.setLightLoginLogo,
    lightWebAppLogo: globalWhitelabel.setLightWebAppLogo,
    darkLoginLogo: globalWhitelabel.setDarkLoginLogo,
    darkWebAppLogo: globalWhitelabel.setDarkWebAppLogo,
    lightLoginBackground: globalWhitelabel.setLightLoginBackground,
    darkLoginBackground: globalWhitelabel.setDarkLoginBackground,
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
  const darkLoginLogoInput = page.getByRole('textbox', {name: 'Dark Mode Logo for Login Page', exact: true});
  const darkWebAppLogoInput = page.getByRole('textbox', {name: 'Dark Mode Logo for WebApp', exact: true});
  const lightLoginBackgroundInput = page.getByRole('textbox', {name: 'Light Mode Background Login Page', exact: true});
  const darkLoginBackgroundInput = page.getByRole('textbox', {name: 'Dark Mode Background Login Page', exact: true});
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
  const setDarkLoginLogo = async (value?: string) => await setTheme(darkLoginLogoInput, value);
  const setDarkWebAppLogo = async (value?: string) => await setTheme(darkWebAppLogoInput, value);
  const setLightLoginBackground = async (value?: string) => await setTheme(lightLoginBackgroundInput, value);
  const setDarkLoginBackground = async (value?: string) => await setTheme(darkLoginBackgroundInput, value);
  const setPrimaryColorForLightMode = async (value?: string) => await setTheme(primaryColorForLightModeInput, value);

  async function setTheme(option: Locator, value?: string) {
    if (!value) {
      await darkModeDropdown.click();
      if (option === disabledOption) {
        await enabledOption.click();
        await clickAndAwaitNotification(page, saveButton, notifications.changeSaved);
        await darkModeDropdown.click();
      };
      await option.click();
    } else {
      await option.scrollIntoViewIfNeeded();
      await option.clear();
      await option.fill(value);
    };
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
    setDarkLoginLogo,
    setDarkWebAppLogo,
    setLightLoginBackground,
    setDarkLoginBackground,
    setPrimaryColorForLightMode,
  };
}
