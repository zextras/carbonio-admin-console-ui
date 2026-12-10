import { Page } from "playwright";
import {BaseApplicationPage} from "../../Pages/BaseApplicationPage";

export class SettingsTab extends BaseApplicationPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    SettingsTabContainer: this.page.locator('"General Settings" >> nth=1'),
    SettingsTabAppearance: this.page.locator('#appearance'),
    SettingsTabLanguage: this.page.locator('#language'),
    SettingsTabOutofOfficeSettings: this.page.locator('#out_of_office'),
    SettingsTabSearch: this.page.locator('#search_prefs'),
    SettingsTabApplicationVersions: this.page.locator('#search_prefs'),
    SettingsTabUserQuota: this.page.locator('#user_quota'),
    SettingsTabAccountSection: this.page.locator('"Accounts" >> nth=1'),
    SettingsTabMails: this.page.locator('"Mails settings"'),
    SettingsTabCalendars: this.page.locator('div[data-testid="accordion-item"]:has-text("Calendars")'),
    SettingsTabCalendarsGeneral: this.page.locator('#general'),
    SettingsTabWorkWeek: this.page.locator('#work_week'),
    SettingsTabCreatingAppointments: this.page.locator('#create_appt_settings'),
    SettingsTabAppleICal: this.page.locator('#ical'),
    SettingsTabPermissions: this.page.locator('#permissions'),
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Input = {
    AutoReplyMessage: this.page.locator('[placeholder="Auto-Reply Message:"]'),
    StartTime: this.page.locator('[name="Start Time:"]'),
    EndTime: this.page.locator('[name="End Time:"]'),
  }

  Dropdowns = {
    ApperanseThemeOptionsDarkMode: this.page.getByTestId('select-dark-theme'),
    Language: {
      English: this.page.locator('"English - English"'),
      German: this.page.locator('"Deutsch - Deutsch"'),
      Kyrgyz: this.page.locator('"Kyrgyz - Кыргызча"'),
    },
    OutOffOffice: {
      Out: this.page.locator('"Out of Office"'),
      ExternalSenders: this.page.locator('"External Senders"'),
      SendAutoReplies: this.page.locator('"Send auto-replies during the following period:"'),
    },
  };

  Elements = {
    SelectedExternalSenders: (value: string) => this.Containers.SettingsTabOutofOfficeSettings.locator(`[data-component="Text"]:text-is("${value}")`),
  };

  DropdownsFields = {
    ApperanseThemeOptionsDarkModeFields: {
      Auto: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('Auto', {exact: true}),
      Enabled: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('Enabled', {exact: true}),
      Disabled: this.page.locator('[data-testid="dropdown-popper-list"]').getByText('Disabled', {exact: true}),
    },
    LanguageFields: {
      German: this.page.locator('"German - Deutsch"'),
    },
    DropdownItemByText: (value: string) => this.Containers.DropdownContainer.locator(`[data-testid="dropdown-item"] [data-component="Text"]:text-is("${value}")`),
  };

  ToggleButtons = {
    Enabled: (toggleName: string) => this.Containers.SettingsTabOutofOfficeSettings.locator(`//div[text()='${toggleName}']/parent::div/preceding-sibling::div/*[@data-testid='icon: ToggleRight']`),
    Disabled: (toggleName: string) => this.Containers.SettingsTabOutofOfficeSettings.locator(`//div[text()='${toggleName}']/parent::div/preceding-sibling::div/*[@data-testid='icon: ToggleLeftOutline']`),
  };

  Buttons = {
    Save: this.page.locator('"Save"'),
    Reload: this.page.locator('button >> "Reload"'),
  };

  Checkboxes = {
    CheckedCheckBoxByName: (name: string) => this.Containers.SettingsTabOutofOfficeSettings.locator(`div[data-testid="checkbox"]:has-text("${name}")`).locator('[data-testid="icon: CheckmarkSquare"]'),
    UncheckedCheckBoxByName: (name: string) => this.Containers.SettingsTabOutofOfficeSettings.locator(`div[data-testid="checkbox"]:has-text("${name}")`).locator('[data-testid="icon: Square"]'),
  };
};
