import {type Page, expect} from '@playwright/test';

const POLLING_INTERVAL_LABELS: Record<string, string> = {
  '500': 'As New Mail Arrives',
  '31536000s': 'Manually',
};

const TIME_ZONE_LABELS: Record<string, string> = {
  UTC: 'GMT/UTC Coordinated Universal Time',
  'America/Los_Angeles': 'GMT -08:00 US/Canada Pacific',
};

function expectedPollingIntervalLabel(value?: string): string {
  if (!value) {
    return 'As New Mail Arrives';
  }
  if (value in POLLING_INTERVAL_LABELS) {
    return POLLING_INTERVAL_LABELS[value];
  }
  const minutes = /^(\d+)m$/.exec(value);
  return minutes ? `${minutes[1]} Minutes` : value;
}

function expectedTimeZoneLabel(value?: string): string {
  if (!value) {
    return 'GMT/UTC Coordinated Universal Time';
  }
  return TIME_ZONE_LABELS[value] ?? value;
}

export function preferencesCos(page: Page) {
  const dropdownList = page.getByRole('listbox');

  // Accessibility gap: section titles are <strong> text, not headings (carbonio-admin-console-ui
  // apps/admin-ui-cos/src/views/cos/preferences/sections/general-options.tsx:27 and the other sections).
  const title = page.getByRole('heading', {name: 'Preferences', exact: true, level: 2});
  const generalOptionsTitle = page.getByText('General Options', {exact: true});
  const mailOptionsTitle = page.getByText('Mail Options', {exact: true});
  const receivingMailsTitle = page.getByText('Receiving Mails', {exact: true});
  const forwardingTitle = page.getByText('Forwarding', {exact: true});
  const sendingMailsTitle = page.getByText('Sending Mails', {exact: true});
  const contactOptionsTitle = page.getByText('Contact Options', {exact: true});
  const calendarOptionsTitle = page.getByText('Calendar Options', {exact: true});
  const dropdownOption = (option: string) => dropdownList.getByRole('option', {name: option, exact: true});

  const languageDropdown = page.getByRole('button', {name: 'Language', exact: true});
  const displayByDropdown = page.getByRole('button', {name: 'Display by', exact: true});
  const defaultCharsetDropdown = page.getByRole('button', {name: 'Default Charset', exact: true});
  const pollingIntervalUnitDropdown = page.getByRole('button', {name: 'Days / Hours / Minutes / Sec', exact: true});
  const pollingIntervalDropdown = page.getByRole('button', {name: 'Polling interval (time after which to check for new mail)', exact: true});
  const readReceiptSettingsDropdown = page.getByRole('button', {name: 'Read Receipt settings', exact: true});
  const timeZoneDropdown = page.getByRole('button', {name: 'Time Zone', exact: true});
  const appointmentDefaultDurationDropdown = page.getByRole('button', {name: 'Appointment’s Default Duration', exact: true});
  const appointmentReminderDropdown = page.getByRole('button', {name: 'Appointment Reminder (minutes before)', exact: true});
  const defaultCalendarViewDropdown = page.getByRole('button', {name: 'Default Calendar View', exact: true});
  const weekStartsOnDropdown = page.getByRole('button', {name: 'The Week starts on', exact: true});
  const defaultAppointmentVisibilityDropdown = page.getByRole('button', {name: 'Default appointment visibility', exact: true});

  const maxAttachmentSizeInput = page.getByRole('spinbutton', {name: 'Maximum size (bytes) allowed for each attachment', exact: true});
  const minMailPollingIntervalInput = page.getByRole('spinbutton', {name: 'Minimum mail polling interval', exact: true});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});
  const cancelButton = page.getByRole('button', {name: 'Cancel', exact: true});

  const viewMailAsHtmlSwitch = page.getByRole('switch', {name: 'View mail as HTML (when possible)', exact: true});
  const autoDeleteDuplicateMessagesSwitch = page.getByRole('switch', {name: 'Auto-Delete duplicate messages', exact: true});
  const newMailToastNotificationSwitch = page.getByRole('switch', {name: 'Enable New Mail Toast Notification', exact: true});
  const userCanSpecifyForwardingAddressSwitch = page.getByRole('switch', {name: 'User can specify forwarding address', exact: true});
  const userCanSpecifyForwardingFilterSwitch = page.getByRole('switch', {name: 'User can specify mail forwarding filter', exact: true});
  const saveToSentSwitch = page.getByRole('switch', {name: 'Save to sent', exact: true});
  const allowAskForReadReceiptSwitch = page.getByRole('switch', {name: 'Allow the user to ask for a read receipt', exact: true});
  const autoAddContactsSwitch = page.getByRole('switch', {name: 'Enable auto-add contacts', exact: true});
  const useGalToAutoFillSwitch = page.getByRole('switch', {name: 'Use GAL to auto-fill', exact: true});
  const remindersOfPastAppointmentsSwitch = page.getByRole('switch', {name: 'Enable reminders of appointments in the past', exact: true});
  const allowSendingCancellationMailSwitch = page.getByRole('switch', {name: 'Allow sending cancellation mail', exact: true});
  const autoAddForwardedAppointmentsSwitch = page.getByRole('switch', {name: 'Automatically add forwarded appointments to the calendar', exact: true});
  const addInvitesWithPublishMethodSwitch = page.getByRole('switch', {name: 'Add invites with PUBLISH method', exact: true});
  const autoAddAppointmentsWhenInvitedSwitch = page.getByRole('switch', {name: 'Automatically add appointments when the user is invited', exact: true});
  const autoDeclineIfSenderBlacklistedSwitch = page.getByRole('switch', {name: 'Auto-decline if the sender is blacklisted', exact: true});
  const notifyChangesByDelegatedAccountsSwitch = page.getByRole('switch', {name: 'Notify changes made by delegated accounts', exact: true});
  const useICalDelegationModelSwitch = page.getByRole('switch', {name: 'Use iCal delegation model for shared calendars', exact: true});

  async function checkDropdownListsOpen() {
    const dropdowns = [
      languageDropdown,
      displayByDropdown,
      defaultCharsetDropdown,
      pollingIntervalUnitDropdown,
      pollingIntervalDropdown,
      readReceiptSettingsDropdown,
      timeZoneDropdown,
      appointmentDefaultDurationDropdown,
      appointmentReminderDropdown,
      defaultCalendarViewDropdown,
      weekStartsOnDropdown,
      defaultAppointmentVisibilityDropdown,
    ];
    for (const dropdown of dropdowns) {
      await dropdown.click();
      await expect.soft(dropdownList, `Dropdown list should be visible for ${dropdown}`).toBeVisible();
      await dropdown.click();
      await expect(dropdownList).toBeHidden();
    }
  }

  async function checkSectionTitlesVisibility() {
    await expect.soft(generalOptionsTitle).toBeVisible();
    await expect.soft(mailOptionsTitle).toBeVisible();
    await expect.soft(receivingMailsTitle).toBeVisible();
    await expect.soft(forwardingTitle).toBeVisible();
    await expect.soft(sendingMailsTitle).toBeVisible();
    await expect.soft(contactOptionsTitle).toBeVisible();
    await expect.soft(calendarOptionsTitle).toBeVisible();
  }

  async function checkDefaultToggleStates() {
    await expect.soft(viewMailAsHtmlSwitch).toBeChecked();
    await expect.soft(autoDeleteDuplicateMessagesSwitch).toBeChecked();
    await expect.soft(newMailToastNotificationSwitch).not.toBeChecked();
    await expect.soft(userCanSpecifyForwardingAddressSwitch).toBeChecked();
    await expect.soft(userCanSpecifyForwardingFilterSwitch).toBeChecked();
    await expect.soft(saveToSentSwitch).toBeChecked();
    await expect.soft(allowAskForReadReceiptSwitch).toBeChecked();
    await expect.soft(autoAddContactsSwitch).toBeChecked();
    await expect.soft(useGalToAutoFillSwitch).toBeChecked();
    await expect.soft(remindersOfPastAppointmentsSwitch).toBeChecked();
    await expect.soft(allowSendingCancellationMailSwitch).not.toBeChecked();
    await expect.soft(autoAddForwardedAppointmentsSwitch).toBeChecked();
    await expect.soft(addInvitesWithPublishMethodSwitch).not.toBeChecked();
    await expect.soft(autoAddAppointmentsWhenInvitedSwitch).toBeChecked();
    await expect.soft(autoDeclineIfSenderBlacklistedSwitch).not.toBeChecked();
    await expect.soft(notifyChangesByDelegatedAccountsSwitch).not.toBeChecked();
    await expect.soft(useICalDelegationModelSwitch).not.toBeChecked();
  }

  async function checkDefaultDropdownValues(cosAttrs?: {
    zimbraPrefMailPollingInterval?: string;
    zimbraPrefTimeZoneId?: string;
  }) {
    await expect.soft(languageDropdown).toHaveText('English - English');
    await expect.soft(displayByDropdown).toHaveText('Conversation');
    await expect.soft(pollingIntervalUnitDropdown).toHaveText('Minutes');
    await expect
      .soft(pollingIntervalDropdown)
      .toHaveText(expectedPollingIntervalLabel(cosAttrs?.zimbraPrefMailPollingInterval));
    await expect.soft(readReceiptSettingsDropdown).toHaveText('Ask me');
    await expect.soft(timeZoneDropdown).toHaveText(expectedTimeZoneLabel(cosAttrs?.zimbraPrefTimeZoneId));
    await expect.soft(appointmentDefaultDurationDropdown).toHaveText('60 Minutes');
    await expect.soft(appointmentReminderDropdown).toHaveText('5');
    await expect.soft(defaultCalendarViewDropdown).toHaveText('Work Week View');
    await expect.soft(weekStartsOnDropdown).toHaveText('Sunday');
    await expect.soft(defaultAppointmentVisibilityDropdown).toHaveText('Public');
  }

  async function checkDefaultInputValues() {
    await expect.soft(maxAttachmentSizeInput).toHaveValue('2147483648');
    await expect.soft(minMailPollingIntervalInput).toHaveValue('2');
  }

  return {
    title,
    dropdownOption,
    displayByDropdown,
    maxAttachmentSizeInput,
    saveButton,
    cancelButton,
    viewMailAsHtmlSwitch,
    saveToSentSwitch,
    autoAddContactsSwitch,
    checkDropdownListsOpen,
    checkSectionTitlesVisibility,
    checkDefaultToggleStates,
    checkDefaultDropdownValues,
    checkDefaultInputValues,
  };
}
