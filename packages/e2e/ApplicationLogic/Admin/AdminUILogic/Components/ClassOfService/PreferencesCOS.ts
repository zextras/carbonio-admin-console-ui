import { Page, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class PreferencesCOS extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownList: this.page.getByRole('listbox'),
  };

  // Accessibility gap: section titles are <strong> text, not headings (carbonio-admin-console-ui
  // apps/admin-ui-cos/src/views/cos/preferences/sections/general-options.tsx:27 and the other sections).
  Elements = {
    Title: this.page.getByRole('heading', {name: 'Preferences', exact: true, level: 2}),
    GeneralOptionsTitle: this.page.getByText('General Options', {exact: true}),
    MailOptionsTitle: this.page.getByText('Mail Options', {exact: true}),
    ReceivingMailsTitle: this.page.getByText('Receiving Mails', {exact: true}),
    ForwardingTitle: this.page.getByText('Forwarding', {exact: true}),
    SendingMailsTitle: this.page.getByText('Sending Mails', {exact: true}),
    ContactOptionsTitle: this.page.getByText('Contact Options', {exact: true}),
    CalendarOptionsTitle: this.page.getByText('Calendar Options', {exact: true}),
    DropdownOption: (option: string) => this.Containers.DropdownList.getByRole('option', {name: option, exact: true}),
  };

  Dropdowns = {
    Language: this.page.getByRole('button', {name: 'Language', exact: true}),
    DisplayBy: this.page.getByRole('button', {name: 'Display by', exact: true}),
    DefaultCharset: this.page.getByRole('button', {name: 'Default Charset', exact: true}),
    PollingIntervalUnit: this.page.getByRole('button', {name: 'Days / Hours / Minutes / Sec', exact: true}),
    PollingInterval: this.page.getByRole('button', {name: 'Polling interval (time after which to check for new mail)', exact: true}),
    ReadReceiptSettings: this.page.getByRole('button', {name: 'Read Receipt settings', exact: true}),
    TimeZone: this.page.getByRole('button', {name: 'Time Zone', exact: true}),
    AppointmentDefaultDuration: this.page.getByRole('button', {name: 'Appointment’s Default Duration', exact: true}),
    AppointmentReminder: this.page.getByRole('button', {name: 'Appointment Reminder (minutes before)', exact: true}),
    DefaultCalendarView: this.page.getByRole('button', {name: 'Default Calendar View', exact: true}),
    WeekStartsOn: this.page.getByRole('button', {name: 'The Week starts on', exact: true}),
    DefaultAppointmentVisibility: this.page.getByRole('button', {name: 'Default appointment visibility', exact: true}),
  };

  Inputs = {
    MaxAttachmentSize: this.page.getByRole('spinbutton', {name: 'Maximum size (bytes) allowed for each attachment', exact: true}),
    MinMailPollingInterval: this.page.getByRole('spinbutton', {name: 'Minimum mail polling interval', exact: true}),
  };

  Buttons = {
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
    Cancel: this.page.getByRole('button', {name: 'Cancel', exact: true}),
  };

  Toggles = {
    ViewMailAsHtml: this.page.getByRole('switch', {name: 'View mail as HTML (when possible)', exact: true}),
    AutoDeleteDuplicateMessages: this.page.getByRole('switch', {name: 'Auto-Delete duplicate messages', exact: true}),
    NewMailToastNotification: this.page.getByRole('switch', {name: 'Enable New Mail Toast Notification', exact: true}),
    UserCanSpecifyForwardingAddress: this.page.getByRole('switch', {name: 'User can specify forwarding address', exact: true}),
    UserCanSpecifyForwardingFilter: this.page.getByRole('switch', {name: 'User can specify mail forwarding filter', exact: true}),
    SaveToSent: this.page.getByRole('switch', {name: 'Save to sent', exact: true}),
    AllowAskForReadReceipt: this.page.getByRole('switch', {name: 'Allow the user to ask for a read receipt', exact: true}),
    AutoAddContacts: this.page.getByRole('switch', {name: 'Enable auto-add contacts', exact: true}),
    UseGalToAutoFill: this.page.getByRole('switch', {name: 'Use GAL to auto-fill', exact: true}),
    RemindersOfPastAppointments: this.page.getByRole('switch', {name: 'Enable reminders of appointments in the past', exact: true}),
    AllowSendingCancellationMail: this.page.getByRole('switch', {name: 'Allow sending cancellation mail', exact: true}),
    AutoAddForwardedAppointments: this.page.getByRole('switch', {name: 'Automatically add forwarded appointments to the calendar', exact: true}),
    AddInvitesWithPublishMethod: this.page.getByRole('switch', {name: 'Add invites with PUBLISH method', exact: true}),
    AutoAddAppointmentsWhenInvited: this.page.getByRole('switch', {name: 'Automatically add appointments when the user is invited', exact: true}),
    AutoDeclineIfSenderBlacklisted: this.page.getByRole('switch', {name: 'Auto-decline if the sender is blacklisted', exact: true}),
    NotifyChangesByDelegatedAccounts: this.page.getByRole('switch', {name: 'Notify changes made by delegated accounts', exact: true}),
    UseICalDelegationModel: this.page.getByRole('switch', {name: 'Use iCal delegation model for shared calendars', exact: true}),
  };


  async checkDropdownListsOpen() {
    for (const dropdown of Object.values(this.Dropdowns)) {
      await dropdown.click();
      await expect.soft(this.Containers.DropdownList, `Dropdown list should be visible for ${dropdown}`).toBeVisible();
      await dropdown.click();
      await expect(this.Containers.DropdownList).toBeHidden();
    }
  }

  async checkSectionTitlesVisibility() {
    await expect.soft(this.Elements.GeneralOptionsTitle).toBeVisible();
    await expect.soft(this.Elements.MailOptionsTitle).toBeVisible();
    await expect.soft(this.Elements.ReceivingMailsTitle).toBeVisible();
    await expect.soft(this.Elements.ForwardingTitle).toBeVisible();
    await expect.soft(this.Elements.SendingMailsTitle).toBeVisible();
    await expect.soft(this.Elements.ContactOptionsTitle).toBeVisible();
    await expect.soft(this.Elements.CalendarOptionsTitle).toBeVisible();
  }

  async checkDefaultToggleStates() {
    await expect.soft(this.Toggles.ViewMailAsHtml).toBeChecked();
    await expect.soft(this.Toggles.AutoDeleteDuplicateMessages).toBeChecked();
    await expect.soft(this.Toggles.NewMailToastNotification).not.toBeChecked();
    await expect.soft(this.Toggles.UserCanSpecifyForwardingAddress).toBeChecked();
    await expect.soft(this.Toggles.UserCanSpecifyForwardingFilter).toBeChecked();
    await expect.soft(this.Toggles.SaveToSent).toBeChecked();
    await expect.soft(this.Toggles.AllowAskForReadReceipt).toBeChecked();
    await expect.soft(this.Toggles.AutoAddContacts).toBeChecked();
    await expect.soft(this.Toggles.UseGalToAutoFill).toBeChecked();
    await expect.soft(this.Toggles.RemindersOfPastAppointments).toBeChecked();
    await expect.soft(this.Toggles.AllowSendingCancellationMail).not.toBeChecked();
    await expect.soft(this.Toggles.AutoAddForwardedAppointments).toBeChecked();
    await expect.soft(this.Toggles.AddInvitesWithPublishMethod).not.toBeChecked();
    await expect.soft(this.Toggles.AutoAddAppointmentsWhenInvited).toBeChecked();
    await expect.soft(this.Toggles.AutoDeclineIfSenderBlacklisted).not.toBeChecked();
    await expect.soft(this.Toggles.NotifyChangesByDelegatedAccounts).not.toBeChecked();
    await expect.soft(this.Toggles.UseICalDelegationModel).not.toBeChecked();
  }

  async checkDefaultDropdownValues() {
    await expect.soft(this.Dropdowns.Language).toHaveText('English - English');
    await expect.soft(this.Dropdowns.DisplayBy).toHaveText('Conversation');
    await expect.soft(this.Dropdowns.PollingIntervalUnit).toHaveText('Minutes');
    await expect.soft(this.Dropdowns.PollingInterval).toHaveText('As New Mail Arrives');
    await expect.soft(this.Dropdowns.ReadReceiptSettings).toHaveText('Ask me');
    await expect.soft(this.Dropdowns.TimeZone).toHaveText('GMT/UTC Coordinated Universal Time');
    await expect.soft(this.Dropdowns.AppointmentDefaultDuration).toHaveText('60 Minutes');
    await expect.soft(this.Dropdowns.AppointmentReminder).toHaveText('5');
    await expect.soft(this.Dropdowns.DefaultCalendarView).toHaveText('Work Week View');
    await expect.soft(this.Dropdowns.WeekStartsOn).toHaveText('Sunday');
    await expect.soft(this.Dropdowns.DefaultAppointmentVisibility).toHaveText('Public');
  }

  async checkDefaultInputValues() {
    await expect.soft(this.Inputs.MaxAttachmentSize).toHaveValue('2147483648');
    await expect.soft(this.Inputs.MinMailPollingInterval).toHaveValue('2');
  }
}
