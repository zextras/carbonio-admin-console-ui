import { Locator, Page } from 'playwright';
import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class SideSecondarySettingsMenu extends BaseApplicationPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator(this.InheritedFields.SideSecondaryBarLocator),
    UserQuotaSection: this.page.locator('#user_quota'),
  };

  Tabs = {
    GeneralSettings: this.Containers.MainContainer.locator('"General Settings"'),
    Accounts: this.Containers.MainContainer.locator('"Accounts"'),
    Mails: this.Containers.MainContainer.locator('"Mails"'),
    Calendars: this.Containers.MainContainer.locator('"Calendars"'),
    Contacts: this.Containers.MainContainer.locator('"Contacts"'),
    Chats: this.Containers.MainContainer.locator('"Chats"'),
    Auth: this.Containers.MainContainer.locator('"Auth"'),
    SMime: this.Containers.MainContainer.locator('"S/MIME Certificates"'),
    Storage: this.Containers.MainContainer.locator('"Storage"'),
  };

  ParagraphMails = {
    Signatures: this.Containers.MainContainer.locator('"Signatures"'),
    UserQuota: this.Containers.MainContainer.locator(`"User's quota"`),
  };

  Chevrons = {
    GeneralSettingsShevronDown: this.Containers.MainContainer.locator('[data-testid="accordion-item"]:has([data-component="Text"]:text-is("General Settings"))').locator(this.InheritedFields.ChevronDown),
    MailsShevronDown: this.Containers.MainContainer.locator('[data-testid="accordion-item"]:has([data-component="Text"]:text-is("Mails"))').locator(this.InheritedFields.ChevronDown),
    CalendarsShevronDown: this.Containers.MainContainer.locator('[data-testid="accordion-item"]:has([data-component="Text"]:text-is("Calendars"))').locator(this.InheritedFields.ChevronDown),
  };

  MailsTabs = {
    displayingMessages: this.page.locator(`text="Displaying Messages"`),
    receivingMessages: this.page.locator(`text="Receiving Messages"`),
    signatures: this.page.locator(`text="Signatures"`),
    signaturesUsage: this.page.locator(`text="Signatures Usage"`),
    composingMessages: this.page.locator(`text="Composing Messages"`),
    filters: this.page.locator(`text="Filters"`),
    trustedAddresses: this.page.locator(`text="Trusted addresses"`),
    allowedSendersList: this.page.locator(`text="Allowed senders list"`),
    blockedSendersList: this.page.locator(`text="Blocked senders list"`),
  };

  CalendarsTabs = {
    general: this.page.locator(`text="General"`),
    workWeek: this.page.locator(`text="Work week"`),
    creatingAppointments: this.page.locator(`text="Creating Appointments"`),
    appleICal: this.page.locator(`text="Apple iCal"`),
    permissions: this.page.locator(`text="Permissions"`),
  };

  async OpenSecondaryMenuTab(tab: Locator) {
    await tab.click();
  };

  async openMailsSignatures() {
    await this.Chevrons.MailsShevronDown.click();
    await this.ParagraphMails.Signatures.click();
  }
};
