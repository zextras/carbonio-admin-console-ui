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
  | 'darkWebAppLogo'
  | 'lightLoginBackground'
  | 'primaryColorForLightMode';

// To disable dark mode, or to set the dark-mode logo, dark mode must be on first: the caller enables it over
// SOAP (resetApi(page, domain).enableDomainDarkMode()) before calling, and reloads the console when the form
// must start from it (the console keeps the theme it loaded with the page). Doing it here with a first save
// made the second, identical "change saved" snackbar wait 5 s for the first one to go.
export async function setDomainTheme(page: Page, option: DomainThemeOption, value?: string): Promise<void> {
  await domainsSideMenu(page).detailsWhitelabelSettingItem.click();
  const whitelabel = domainsDetailsWhitelabelSettings(page);
  await whitelabel.endUserTab.click();
  const setters: Record<DomainThemeOption, (val?: string) => Promise<void>> = {
    darkModeEnabled: whitelabel.setDarkModeEnabled,
    darkModeDisabled: whitelabel.setDarkModeDisabled,
    title: whitelabel.setTitle,
    copyrightsInformation: whitelabel.setCopyrightsInformation,
    lightLoginLogo: whitelabel.setLightLoginLogo,
    lightWebAppLogo: whitelabel.setLightWebAppLogo,
    darkWebAppLogo: whitelabel.setDarkWebAppLogo,
    lightLoginBackground: whitelabel.setLightLoginBackground,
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
  const darkWebAppLogoInput = page.getByRole('textbox', {name: 'Dark Mode Logo for WebApp', exact: true});
  const lightLoginBackgroundInput = page.getByRole('textbox', {name: 'Light Mode Background Login Page', exact: true});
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
  const setDarkWebAppLogo = async (value?: string) => await setTheme(darkWebAppLogoInput, value);
  const setLightLoginBackground = async (value?: string) => await setTheme(lightLoginBackgroundInput, value);
  const setPrimaryColorForLightMode = async (value?: string) => await setTheme(primaryColorForLightModeInput, value);

  async function setTheme(option: Locator, value?: string) {
    if (!value) {
      await darkModeDropdown.click();
      await option.click();
    } else {
      await option.clear();
      await option.fill(value);
    }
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
    setDarkWebAppLogo,
    setLightLoginBackground,
    setPrimaryColorForLightMode,
  };
}
