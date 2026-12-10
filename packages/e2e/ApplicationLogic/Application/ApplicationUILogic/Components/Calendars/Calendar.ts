import { expect } from 'playwright/test';
import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';
import { notifications } from '../../../appData/appConstants';

export class Calendar extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[data-testid="MainCalendarContainer"]'),
    AppointmentPopupContainer: this.page.locator('div[data-testid=popper]'),
    ActionsDropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
    ModalContainer: this.page.locator(this.mainLocators.modalWindowLocator),
    CalendarView: this.page.locator('div[data-testid="CalendarToolbar"]'),
    AppointmentItem: this.page.locator('.rbc-event'),
  };

  Selectors = {
    PrivateAppLockIconSelector: this.page.locator('[data-testid*="Lock"]'),
    NeedActionsIconSelector: this.page.locator('[data-testid*="CalendarWarning"]'),
  };

  Elements = {
    Appointment:(title: string) => this.Containers.MainContainer.locator('[data-testid="calendar-event"]').locator(`"${title}"`).first(),
    AppointmentsWithTitle: (title: string) => this.Containers.MainContainer.locator('[data-testid="calendar-event"]').locator(`"${title}"`),
    AllDayAppointment: this.Containers.MainContainer.locator('[class="rbc-allday-cell"]').locator('[data-testid="calendar-event"]'),
    CurrentDate: this.Containers.MainContainer.locator('[data-testid="CurrentDateContainer"] [data-component="Text"]'),
    AllDayCell: this.Containers.MainContainer.locator('.rbc-day-bg'),
    CurrentMonthDayCell: this.Containers.MainContainer.locator('.rbc-day-bg:not(.rbc-off-range-bg)'),
    Column: this.Containers.MainContainer.locator('.rbc-time-column'),
    TimeSlot: this.Containers.MainContainer.locator('[class^="rbc-day-slot"] .rbc-time-slot'),
    TimeSlotLabel: (text: string) => this.Containers.MainContainer.locator(`.rbc-time-gutter .rbc-label:has-text("${text}")`),
    WorkWeekButton: this.Containers.MainContainer.locator('[data-testid="WorkWeekButton"]'),
    NextDateArrow: this.Containers.MainContainer.locator('[data-testid*="ChevronRight"]'),
    TodayButton: this.Containers.MainContainer.locator('button:has-text("today")'),
    DayButton: this.Containers.MainContainer.locator('"Day"'),
    MonthButton: this.Containers.MainContainer.locator('"Month"'),
    NotToday: this.Containers.MainContainer.locator('div.rbc-day-slot:not(.rbc-today)'),
    ActionWithAppointmentNotification: this.page.locator(this.mainLocators.notificationLocator),
    AppointmentWithTitle: (title: string) => this.Containers.MainContainer.locator('[data-testid="calendar-event"]').locator(`"${title}"`),
    AppointmentTime: this.page.locator('[data-testid="calendar-event-inner-container"] [data-tooltip-target]+div [data-component="Text"]'),
    AppointmentTimeRange: (title: string) => this.Containers.MainContainer.locator(`[data-testid="calendar-event-inner-container"]:has-text("${title}") [data-component="Text"]:not([data-testid="event-title"])`).first(),
    AppointmentSize: this.Containers.AppointmentItem.locator('.rbc-addons-dnd-resize-ns-icon').last(),
    WorkWeekButton: this.page.locator('[data-testid="WorkWeekButton"]'),
    GlobIconPopup: this.page.locator(this.InheritedFields.Tooltip),
    AppointmentTagIcon: (appointmentTitle) => this.Containers.MainContainer.locator('[data-testid="calendar-event"]', {hasText: `${appointmentTitle}`}).locator('[data-testid="TagSingleIcon"]'),
    AcceptedAppointmentIcon: (appointmentTitle: string) => this.Containers.MainContainer.locator(`[data-testid="calendar-event-inner-container"]:has-text("${appointmentTitle}") [data-testid="icon: StatusAccept"]`),
    TentativeAppointmentIcon: (appointmentTitle: string) => this.Containers.MainContainer.locator(`[data-testid="calendar-event-inner-container"]:has-text("${appointmentTitle}") [data-testid="icon: StatusMaybe"]`),
    DeclinedAppointmentIcon: (appointmentTitle: string) => this.Containers.MainContainer.locator(`[data-testid="calendar-event-inner-container"]:has-text("${appointmentTitle}") [data-testid="icon: StatusDenied"]`),
  };

  AppointmentPopup = {
    EditButton: this.Containers.AppointmentPopupContainer.locator('"Edit"'),
    OtherActionsDropdown: this.Containers.AppointmentPopupContainer.locator('[data-testid$="ChevronDown"]'),
    InstanceButton: this.Containers.AppointmentPopupContainer.locator('"Instance"'),
    SeriesButton: this.Containers.AppointmentPopupContainer.locator('"Series"'),
    ResponseOptionDropdown: this.Containers.AppointmentPopupContainer.locator('[data-testid="response-options"]'),
    CurrentDateAndTimeInterval: this.Containers.AppointmentPopupContainer.locator('//*[@data-testid="icon: ClockOutline"]/following::*[@data-component="Text"]').first(),
    GlobeIcon: this.Containers.AppointmentPopupContainer.locator('[data-testid*="GlobeOutline"]'),
    CloseIcon: this.page.locator('[data-testid*="CloseOutline"]').first(),
  };

  OtherActionsDropdown = {
    OtherActionsDelete: this.Containers.ActionsDropdownContainer.locator('"Delete"'),
    OtherActionsDeletePermanently: this.Containers.ActionsDropdownContainer.locator('"Delete permanently"'),
    OtherActionsMove: this.Containers.ActionsDropdownContainer.locator('"Move"'),
    OtherActionsTags: this.Containers.ActionsDropdownContainer.locator('"Tags"'),
    NewTagButton: this.Containers.ActionsDropdownContainer.locator('"New Tag"'),
    TagItem: this.Containers.ActionsDropdownContainer.locator('[data-testid="dropdown-popper-list"]'),
    OtherActionsOpen: this.Containers.ActionsDropdownContainer.locator('"Open"'),
    OtherActionsCopy: this.Containers.ActionsDropdownContainer.locator('"Copy"'),
    Answer: this.Containers.ActionsDropdownContainer.locator('"Answer"'),
  };

  NeedsActionDropdown = {
    NeedsActionYes: this.page.locator('"Accept"'),
    NeedsActionTentative: this.page.locator('"Tentative"'),
    NeedsActionNo: this.page.locator('"Decline"'),
    NeedsActionProposeNewTime: this.page.locator('"Propose new time"'),
  };

  ReminderPopup = {
    Dismiss: this.Containers.ModalContainer.locator('"DISMISS"'),
    SetNewTime: this.Containers.ModalContainer.locator('_react=[icon="ClockOutline"]'),
    GoToAppointment: this.Containers.ModalContainer.locator('[data-testid="icon: DiagonalArrowRightUp"]'),
    AppointmentTitle: (title: string) => this.Containers.ModalContainer.locator(`"${title}"`),
  };

  DeletePopups = {
    EditMessageButton: this.Containers.ModalContainer.locator('"Edit Message"'),
    DeleteButton: this.Containers.ModalContainer.locator('"Delete"'),
    SendCancellation: this.Containers.ModalContainer.locator('"Send Cancellation"'),
    DeletePermanentlyButton: this.Containers.ModalContainer.locator('"Delete permanently"'),
  };

  CalendarBlock = {
    DaysOfTheWeek: this.page.locator('[class*="rbc-header"]'),
  };

  async DragAndDropAppointmentOnAnotherDay(appointmentTitle) {
    await this.Elements.Appointment(appointmentTitle).dragTo(this.Elements.NotToday.first());
  };

  async CloseReminderPopup() {
    if (await this.Containers.ModalContainer.isVisible() === true) {
      await this.ReminderPopup.Dismiss.click();
    };
  };

  async SelectCalendarView(calendarViewTitle) {
    await this.Containers.CalendarView.locator(`"${calendarViewTitle}"`).click();
  };

  async OpenAppointmentInfoPopup(appointmentTitle) {
    await this.Elements.Appointment(appointmentTitle).waitFor();
    await this.Elements.Appointment(appointmentTitle).click();
  };

  async CloseAppointmentInfoPopup(appointmentTitle) {
    await this.Containers.AppointmentPopupContainer.waitFor();
    await this.Elements.Appointment(appointmentTitle).waitFor();
    await this.Elements.Appointment(appointmentTitle).click();
    await expect(this.Containers.AppointmentPopupContainer).not.toBeVisible();
  };

  async OpenAppointmentOtherActions(appointmentTitle) {
    await this.OpenAppointmentInfoPopup(appointmentTitle);
    await this.AppointmentPopup.OtherActionsDropdown.click();
  };

  async DeleteAppointmentToTrash(appointmentTitle) {
    await this.OpenAppointmentOtherActions(appointmentTitle);
    await this.OtherActionsDropdown.OtherActionsDelete.click();
    await this.DeletePopups.SendCancellation.click();
    await this.WaitForNotificationWithTextHiding(notifications.appointmentToTrash);
  };

  async DeleteAppointmentPermanently(appointmentTitle) {
    await this.OpenAppointmentInfoPopup(appointmentTitle);
    await this.AppointmentPopup.OtherActionsDropdown.click();
    await this.DoAnActionIfElementIsHidden(this.OtherActionsDropdown.OtherActionsDeletePermanently, async () => await this.AppointmentPopup.OtherActionsDropdown.click());
    await this.OtherActionsDropdown.OtherActionsDeletePermanently.click();
    await this.DeletePopups.DeletePermanentlyButton.click();
  };

  async OpenModalForCreateTag(appointmentTitle) {
    await this.OpenAppointmentOtherActions(appointmentTitle);
    await this.OtherActionsDropdown.OtherActionsTags.hover();
    await this.OtherActionsDropdown.NewTagButton.click();
  };

  async ChooseTagForAppointment(appointmentTitle, tagName) {
    await this.OpenAppointmentOtherActions(appointmentTitle);
    await this.OtherActionsDropdown.OtherActionsTags.hover();
    await this.OtherActionsDropdown.TagItem.locator(`"${tagName}"`).click();
  };

  async CalculateCurrentDate() {
    const today = new Date();
    const weekDay = today.toLocaleString('en-US', {weekday: "long"}).toUpperCase();
    const monthAndDate = String(today).slice(4, 10).toUpperCase();
    const weekDayMonthDate = weekDay + ' ' + monthAndDate;
    return weekDayMonthDate;
  };

  async GetHours(date) {
    const hours = await date.getHours();
    if (hours < 10) {
      return '0' + hours;
    };
    return hours;
  };

  async GetMinutes(date) {
    const minutes = await date.getMinutes();
    if (minutes < 10) {
      return '0' + minutes;
    };
    return minutes;
  };

  async GetHoursInterval(date, GetHours) {
    const hoursInterval = await parseInt(await GetHours(date)) + 1;
    if (hoursInterval > 24) {
      return (hoursInterval - 24).toString();
    } else if (hoursInterval == 24) {
      return '00';
    } else if (hoursInterval < 10) {
      return '0' + hoursInterval.toString();
    };
    return hoursInterval.toString();
  };

  async ParseTimeInterval(date, GetHours, GetMinutes) {
    const timeInterval = await GetHours(date) + ":" + await GetMinutes(date) + " " + "-" + " " + await this.GetHoursInterval(date, this.GetHours) + ":" + await GetMinutes(date);
    return timeInterval;
  };

  async ParseDayToGBFull(date) {
    const day = (date.toLocaleDateString('en-GB', {weekday: 'long'}) + ", " + date.toLocaleDateString('en-GB', {month: 'long', day: '2-digit'}));
    return day;
  };

  async ParseYearToGBFull(date) {
    const year = (date.toLocaleDateString('en-GB', {year: 'numeric'}));
    return year;
  };

  async getAppointmentDateText(appointmentTitle: string): Promise<string> {
    await this.OpenAppointmentInfoPopup(appointmentTitle);
    const dateText = await this.AppointmentPopup.CurrentDateAndTimeInterval.textContent();
    return dateText !== null ? dateText.trim() : '';
  }

  getGMTOffset(date: Date) {
    const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const timezoneOffset = date.getTimezoneOffset();
    const hoursOffset = Math.floor(Math.abs(timezoneOffset) / 60);
    const minutesOffset = Math.abs(timezoneOffset) % 60;
    const sign = timezoneOffset < 0 ? '+' : '-';
    const gmtOffset = `GMT ${sign}${String(hoursOffset).padStart(2, '0')}:${String(minutesOffset).padStart(2, '0')}`;
    return gmtOffset + " " + userTimezone;
  }

  getGMTOffsetSignedHours(gmtOffsetString: String) {
    const regex = /GMT\s*([+-]?\d{1,2}):\d{2}/;
    const match = gmtOffsetString.match(regex);
    if (match) {
      return parseInt(match[1], 10);
    }
    throw new Error("Invalid GMT string format");
  }
};
