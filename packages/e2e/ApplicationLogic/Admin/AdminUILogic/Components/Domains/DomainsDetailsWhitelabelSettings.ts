import {Locator, Page} from '@playwright/test';
import { notifications } from '../../../../Application/appData/appConstants';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsDetailsWhitelabelSettings extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  AdditionalContainers = {
    PrimaryColorForLightModeContainer: this.page.locator('_react=[inputName="carbonioWebUiPrimaryColor"]'),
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
    // Accessibility gap: every overridden field shows the same "revert" icon
    // name, and the colour inputs share the label "ex. #225CA8" (admin console
    // apps/admin-ui-domains/src/components/theme/theme-field-input.tsx and
    // views/utility/revert-to-inherited-icon.tsx). The icon is therefore taken
    // from the innermost element holding both the Light Mode colour input and a
    // revert icon, which is that field's own wrapper.
    RefreshColorNumber: this.page.locator('div')
        .filter({has: this.page.locator('[name="carbonioWebUiPrimaryColor"]')})
        .filter({has: this.page.getByRole('img', {name: 'Click to revert to the inherited value', exact: true})})
        .last()
        .getByRole('img', {name: 'Click to revert to the inherited value', exact: true}),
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
      await option.clear();
      await option.fill(value);
    };
    await this.Buttons.Save.click();
    await this.WaitForNotificationWithTextHiding(notifications.changeSaved);
  };
};
