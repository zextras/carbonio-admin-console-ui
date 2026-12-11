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

  const endUserTab = page.locator('[class*="tabItem"]:has-text("END USER")');

  const titleInput = page.locator('[name="carbonioWebUiTitle"]');
  const copyrightsInformationInput = page.locator('[name="carbonioWebUiDescription"]');
  const lightLoginLogoInput = page.locator('[name="carbonioWebUiLoginLogo"]');
  const lightWebAppLogoInput = page.locator('[name="carbonioWebUiAppLogo"]');
  const darkLoginLogoInput = page.locator('[name="carbonioWebUiDarkLoginLogo"]');
  const darkWebAppLogoInput = page.locator('[name="carbonioWebUiDarkAppLogo"]');
  const lightLoginBackgroundInput = page.locator('[name="carbonioWebUiLoginBackground"]');
  const darkLoginBackgroundInput = page.locator('[name="carbonioWebUiDarkLoginBackground"]');
  const primaryColorForLightModeInput = page.locator('[name="carbonioWebUiPrimaryColor"]');

  const saveButton = page.locator('"Save"');
  // Accessibility gap: every overridden field shows the same "revert" icon
  // name, and the colour inputs share the label "ex. #225CA8" (admin console
  // apps/admin-ui-domains/src/components/theme/theme-field-input.tsx and
  // views/utility/revert-to-inherited-icon.tsx). The icon is therefore taken
  // from the innermost element holding both the Light Mode colour input and a
  // revert icon, which is that field's own wrapper.
  const refreshColorNumberButton = page.locator('div')
        .filter({has: page.locator('[name="carbonioWebUiPrimaryColor"]')})
        .filter({has: page.getByRole('img', {name: 'Click to revert to the inherited value', exact: true})})
        .last()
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
