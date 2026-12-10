import { Locator, Page } from 'playwright';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';
import { notifications } from '../../../../Application/appData/appConstants';

export class DomainsGlobalWhitelabelSettings extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Tabs = {
    EndUser: this.page.locator('[class*="tabItem"]:has-text("END USER")'),
    AdminPanel: this.page.locator('[class*="tabItem"]:has-text("ADMIN PANEL")'),
  };

  Textboxes = {
    Title: this.page.locator('[name="carbonioWebUiTitle"]'),
    CopyrightsInformation: this.page.locator('[name="carbonioWebUiDescription"]'),
    LightLoginLogo: this.page.locator('[name="carbonioWebUiLoginLogo"]'),
    LightWebAppLogo: this.page.locator('[name="carbonioWebUiAppLogo"]'),
    DarkLoginLogo: this.page.locator('[name="carbonioWebUiDarkLoginLogo"]'),
    DarkWebAppLogo: this.page.locator('[name="carbonioWebUiDarkAppLogo"]'),
    LightLoginBackground: this.page.locator('[name="carbonioWebUiLoginBackground"]'),
    DarkLoginBackground: this.page.locator('[name="carbonioWebUiDarkLoginBackground"]'),
    PrimaryColorForLightMode: this.page.locator('[name="carbonioWebUiPrimaryColor"]'),
  };

  Buttons = {
    Save: this.page.locator('"Save"'),
  };

  Dropdowns = {
    DarkMode: this.page.getByRole('button', {name: 'Dark Mode', exact: true}),
  };

  DarkModeOptions = {
    Enabled: this.Containers.DropdownContainer.getByRole('option', {name: 'Enabled', exact: true}),
    Disabled: this.Containers.DropdownContainer.getByRole('option', {name: 'Disabled', exact: true}),
  };

  SetThemeOption = {
    DarkModeEnabled: async () => await this.SetTheme(this.DarkModeOptions.Enabled),
    DarkModeDisabled: async () => await this.SetTheme(this.DarkModeOptions.Disabled),
    Title: async (value?: string) => await this.SetTheme(this.Textboxes.Title, value),
    CopyrightsInformation: async (value?: string) => await this.SetTheme(this.Textboxes.CopyrightsInformation, value),
    LightLoginLogo: async (value?: string) => await this.SetTheme(this.Textboxes.LightLoginLogo, value),
    LightWebAppLogo: async (value?: string) => await this.SetTheme(this.Textboxes.LightWebAppLogo, value),
    DarkLoginLogo: async (value?: string) => await this.SetTheme(this.Textboxes.DarkLoginLogo, value),
    DarkWebAppLogo: async (value?: string) => await this.SetTheme(this.Textboxes.DarkWebAppLogo, value),
    LightLoginBackground: async (value?: string) => await this.SetTheme(this.Textboxes.LightLoginBackground, value),
    DarkLoginBackground: async (value?: string) => await this.SetTheme(this.Textboxes.DarkLoginBackground, value),
    PrimaryColorForLightMode: async (value?: string) => await this.SetTheme(this.Textboxes.PrimaryColorForLightMode, value),
  };

  async SetTheme(option: Locator, value?: string) {
    if (!value) {
      await this.Dropdowns.DarkMode.click();
      if (option === this.DarkModeOptions.Disabled) {
        await this.DarkModeOptions.Enabled.click();
        await this.Buttons.Save.click();
        await this.WaitForNotificationWithTextHiding(notifications.changeSaved);
        await this.Dropdowns.DarkMode.click();
      };
      await option.click();
    } else {
      await option.scrollIntoViewIfNeeded();
      await option.clear();
      await option.fill(value);
    };
    await this.Buttons.Save.click();
    await this.WaitForNotificationWithTextHiding(notifications.changeSaved);
  };
};
