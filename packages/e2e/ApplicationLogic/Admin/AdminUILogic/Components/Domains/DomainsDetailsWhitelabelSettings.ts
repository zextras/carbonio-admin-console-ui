import {type Locator, type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import {notifications} from '../../../../Application/appData/appConstants';
import {domainsSideMenu} from './DomainsSideMenu';

export type DomainThemeOption =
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

export async function setDomainTheme(page: Page, option: DomainThemeOption, value?: string): Promise<void> {
  await domainsSideMenu(page).detailsWhitelabelSettingItem.click();
  const whitelabel = domainsDetailsWhitelabelSettings(page);
  await whitelabel.endUserTab.click();
  if (option === 'darkWebAppLogo' || option === 'darkLoginLogo' || option === 'darkLoginBackground') {
    await whitelabel.darkModeDropdown.click();
    await whitelabel.enabledOption.click();
  }
  const setters: Record<DomainThemeOption, (val?: string) => Promise<void>> = {
    darkModeEnabled: whitelabel.setDarkModeEnabled,
    darkModeDisabled: whitelabel.setDarkModeDisabled,
    title: whitelabel.setTitle,
    copyrightsInformation: whitelabel.setCopyrightsInformation,
    lightLoginLogo: whitelabel.setLightLoginLogo,
    lightWebAppLogo: whitelabel.setLightWebAppLogo,
    darkLoginLogo: whitelabel.setDarkLoginLogo,
    darkWebAppLogo: whitelabel.setDarkWebAppLogo,
    lightLoginBackground: whitelabel.setLightLoginBackground,
    darkLoginBackground: whitelabel.setDarkLoginBackground,
    primaryColorForLightMode: whitelabel.setPrimaryColorForLightMode,
  };
  await setters[option](value);
}

export function domainsDetailsWhitelabelSettings(page: Page) {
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
  // Each labelled field is a group named by its label, holding the field's own revert icon.
  const refreshColorNumberButton = page
    .getByRole('group', {name: 'Primary Color for Light Mode', exact: true})
    .getByRole('img', {name: 'Click to revert to the inherited value', exact: true});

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
      await option.clear();
      await option.fill(value);
    };
    await clickAndAwaitNotification(page, saveButton, notifications.changeSaved);
  }

  return {
    endUserTab,
    primaryColorForLightModeInput,
    saveButton,
    refreshColorNumberButton,
    darkModeDropdown,
    enabledOption,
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
