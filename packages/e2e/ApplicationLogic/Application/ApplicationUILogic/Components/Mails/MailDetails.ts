import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class MailDetails extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[data-testid="third-panel"]'),
    OptionsContainer: this.page.locator(this.mainLocators.dropdownLocator),
    MessagesListContainer: this.page.locator('[data-testid="list-wrapper"]'),
    AttachmentInMail: this.page.locator('[data-testid^="attachment-container"]'),
  };

  MailBodyIframe = this.Containers.MainContainer.frameLocator('iframe[title]');

  Elements = {
    Header: this.Containers.MainContainer.locator('[data-testid="PreviewPanelHeader"]'),
    MailPreview: this.Containers.MainContainer.locator('[data-testid^="MailPreview"]'),
    ConversationMessageItem: this.Containers.MainContainer.locator('[class*="HoverContainer"]'),
    Recipient: (userName) => this.Containers.MainContainer.locator(`[data-testid="ContactNamesToRow"] [data-tooltip-target]:has-text("${userName}")`),
    //RecipientByEmail: (email) => this.Containers.MainContainer.locator(`[data-testid="chip-${email}"]`),
    CcRecipient: this.Containers.MainContainer.locator('[data-testid="ContactNamesCcRow"]'),
    BccRecipient: this.Containers.MainContainer.locator('[data-testid="ContactNamesBccRow"]'),
    Body: this.MailBodyIframe.locator('body'),
    SimpleBody: this.page.locator('[data-testid="MessageBody"], [data-testid="text-message-renderer-container"]'),
    TextMessageRenderer: this.page.locator('[data-testid="html-message-renderer-container"]'),
    BodyWrapper: this.page.locator('[data-testid="shadow-dom-wrapper"]'),
    FlagIcon: this.Containers.MainContainer.locator('[data-testid*="Flag"]'),
    ActionWithMailNotification: this.page.locator(this.mainLocators.notificationLocator),
    UndoButton: this.page.locator(this.mainLocators.notificationLocator).locator('"Undo"'),
    AttachmentFile: this.Containers.AttachmentInMail,
    AttachmentFileByName: (fileName: string) => this.page.locator(`[data-testid^="attachment-container-"]:has-text("${fileName}")`),
    AttachmentExtensionIcon: this.Containers.AttachmentInMail.locator('[data-component="Text"]:text-is("EML")'),
    AcceptButton: this.Containers.MainContainer.locator('"Accept"'),
    SmimeIcon: this.Containers.MainContainer.locator('[data-testid="smime-icon"]'),
  };

  AttachmentFileActions = {
    SaveToFile: this.Containers.MainContainer.locator('a:has-text("Save to Files")'),
    Download: this.Containers.MainContainer.locator('[data-testid^="download-attachment-"]'),
    Delete: this.Containers.MainContainer.locator('[data-testid^="remove-attachments-"]'),
    ActionsMenu: this.Containers.AttachmentInMail.locator('[data-testid^="attachment-actions-"]'),
  };

  MailOptions = {
    Edit: this.page.locator('"Edit"'),
    Reply: this.Containers.OptionsContainer.locator('"Reply"'), 
    Forward: this.Containers.OptionsContainer.locator('"Forward"'),
    Delete: this.Containers.OptionsContainer.locator('"Delete"'),
    ShowQuotedText: this.Containers.OptionsContainer.locator('"Show quoted text"'),
    ShowQuotedTextInline: this.Containers.MainContainer.getByRole('button', {name: 'Show quoted text'}),
    MoreOptionsMenu: this.Containers.MainContainer.locator('[data-testid*="MoreVertical"]'),
    NotSpam: this.Containers.OptionsContainer.locator('"Not spam"'),
    DeletePermanently: this.Containers.OptionsContainer.locator('"Delete Permanently"'),
    ExpandRecipientsList: this.Containers.MainContainer.locator('[data-testid="contacs-list-toggle-icon"]'),
  };

  DraftOptions = {
    Delete: this.Containers.OptionsContainer.locator('"Delete"'),
    Move: this.Containers.OptionsContainer.locator('"Move"'),
  };

  MoreOptionsMenu = {
    Move: this.Containers.OptionsContainer.locator('"Move"'),
    Tags: this.Containers.OptionsContainer.locator('"Tags"'),
    Print: this.Containers.OptionsContainer.locator('"Print"'),
    AddFlag: this.Containers.OptionsContainer.locator('"Add flag"'),
    Redirect: this.Containers.OptionsContainer.locator('"Redirect"'),
    EditAsNew: this.Containers.OptionsContainer.locator('"Edit as new"'),
    MarkAsSpam: this.Containers.OptionsContainer.locator('"Mark as spam"'),
    ShowOriginal: this.Containers.OptionsContainer.locator('"Show original"'),
    ForwardAsAttachment: this.Containers.OptionsContainer.locator('"Forward as attachment"'),
    // DeletePermanently: this.Containers.OptionsContainer.locator('"Delete Permanently"'),
    CreateAppointment: this.Containers.OptionsContainer.locator('"Create Appointment"'),
  };

  AppointmentInvitationSections = {
    Location: this.Containers.MainContainer.locator('[data-testid="icon: PinOutline"]').locator("..").locator('+ div [data-component="Text"]'),
    FirstField: this.Containers.MainContainer.locator('[data-testid="invite-response"]'),
    InviteResponce: this.Containers.MainContainer.locator('[data-testid="invite-response"]'),
  };

  AppointmentInvitation = {
    Options: {
      Accept: this.AppointmentInvitationSections.InviteResponce.locator('button:has-text("Accept")'),
      Tentative: this.AppointmentInvitationSections.InviteResponce.locator('button:has-text("Tentative")'),
      Decline: this.AppointmentInvitationSections.InviteResponce.locator('button:has-text("Decline")'),
      ProposeNewTime: this.AppointmentInvitationSections.InviteResponce.locator('button:has-text("Propose new time")'),
      Notify: this.AppointmentInvitationSections.InviteResponce.locator('[data-testid="checkbox"]:has-text("Notify organizer")'),
    },
    ParticipantCount: this.AppointmentInvitationSections.InviteResponce.locator('[data-component="Text"]:has-text("Participant")'),
    Participant: this.AppointmentInvitationSections.InviteResponce.locator('[data-testid="chip"]'),
    SendAnEmail: this.AppointmentInvitationSections.InviteResponce.locator('[data-testid="chip"] button:has([data-testid*="EmailOutline"])'),
    AppointmentTime: this.AppointmentInvitationSections.InviteResponce.locator('[data-component="Text"]').filter({hasText: / .*(\d{4}|GMT|–)/}).nth(1),
  };

  Buttons = {
    NotSpam: this.Containers.MainContainer.locator('"Not spam"'),
    ShowDetails: this.Containers.MainContainer.locator('"Show details"'),
  };

  ReceivedMailData = {
    AttachmentFileText: (text: string) =>  this.Containers.AttachmentInMail.locator(`[data-component="Text"]:has-text("${text}")`),
  };

  MailDetailsChevron = {
    ChevronDown: this.Containers.MainContainer.locator('[data-testid="contacs-list-toggle-icon"]'),
    ChevronUp: this.Containers.MainContainer.locator('[data-testid="contacs-list-toggle-icon"]'),
    SendMailUserTo: this.Containers.MainContainer.locator('[data-testid="ContactNamesToRow"] [data-testid*="EmailOutline"], [data-testid="ContactNamesToRow"] [data-testid="contact-names-row"]')
      .or(this.Containers.MainContainer.getByText('To:', {exact: true}).locator('xpath=following-sibling::*[1]//button[contains(@data-testid,"EmailOutline")]'))
      .or(this.Containers.MainContainer.getByText('To:', {exact: true}).locator('xpath=following-sibling::*[1]//button').first())
      .first(),
    SendMailUserCc: this.Containers.MainContainer.locator('[data-testid="ContactNamesCcRow"] [data-testid*="EmailOutline"], [data-testid="ContactNamesCcRow"] [data-testid="contact-names-row"]')
      .or(this.Containers.MainContainer.getByText('Cc:', {exact: true}).locator('xpath=following-sibling::*[1]//button[contains(@data-testid,"EmailOutline")]'))
      .or(this.Containers.MainContainer.getByText('Cc:', {exact: true}).locator('xpath=following-sibling::*[1]//button').first())
      .first(),
    SendMailUserBcc: this.Containers.MainContainer.locator('[data-testid="ContactNamesBccRow"] [data-testid*="EmailOutline"], [data-testid="ContactNamesBccRow"] [data-testid="contact-names-row"]')
      .or(this.Containers.MainContainer.getByText('Bcc:', {exact: true}).locator('xpath=following-sibling::*[1]//button[contains(@data-testid,"EmailOutline")]'))
      .or(this.Containers.MainContainer.getByText('Bcc:', {exact: true}).locator('xpath=following-sibling::*[1]//button').first())
      .first(),
  };

  async GetMessageBodyHtml(): Promise<string> {
    await this.Elements.BodyWrapper.waitFor();
    return await this.Elements.BodyWrapper.evaluate((element) => {
      const root = element.shadowRoot ?? element;
      const signatureDiv = root.querySelector('.signature-div');
      const messageRenderer = root.querySelector('[data-testid="html-message-renderer-container"]');
      const messageHtml = messageRenderer?.innerHTML ?? root.innerHTML;
      return signatureDiv ? `${messageHtml}${signatureDiv.innerHTML}` : messageHtml;
    });
  };

  async ShowInlineQuotedText() {
    await this.MailOptions.ShowQuotedTextInline.click();
  };

  async getMailBodyHtml(): Promise<string> {
    if (await this.Elements.BodyWrapper.isVisible()) {
      return this.GetMessageBodyHtml();
    }
    if (await this.Elements.TextMessageRenderer.isVisible()) {
      return this.Elements.TextMessageRenderer.innerHTML();
    }
    return this.GetMessageBodyHtml();
  };

  hasTableSignature(html: string): boolean {
    const normalizedHtml = html.replace(/\s+/g, '');
    const markers = ['rgb(1,111,49)', 'TestTest', 'tel99999999', 'border:1pxsolidblack'];
    return markers.every((marker) => normalizedHtml.includes(marker)) && /<table[\s>]/i.test(html);
  };

  async isQuotedTextOverlappingSignature(quotedText: string): Promise<boolean> {
    const layout = await this.Elements.BodyWrapper.evaluate((element, quotedMailBody) => {
      const root = element.shadowRoot ?? element;
      const signatureDiv = root.querySelector('.signature-div');
      if (!signatureDiv) {
        return null;
      }
      let quoteNode: HTMLElement | undefined;
      let smallestQuoteArea = Number.POSITIVE_INFINITY;
      Array.from(root.querySelectorAll('*')).forEach((node) => {
        const quoteElement = node as HTMLElement;
        const text = quoteElement.textContent ?? '';
        if (!text.includes(quotedMailBody) || signatureDiv.contains(quoteElement)) {
          return;
        }
        const box = quoteElement.getBoundingClientRect();
        const area = box.width * box.height;
        if (area > 0 && area < smallestQuoteArea) {
          smallestQuoteArea = area;
          quoteNode = quoteElement;
        }
      });
      if (!quoteNode) {
        return null;
      }
      const signatureBox = signatureDiv.getBoundingClientRect();
      const quoteBox = quoteNode.getBoundingClientRect();
      const verticalOverlap = quoteBox.top < signatureBox.bottom && quoteBox.bottom > signatureBox.top;
      const horizontalOverlap = quoteBox.left < signatureBox.right && quoteBox.right > signatureBox.left;
      const stackedVertically = quoteBox.bottom <= signatureBox.top + 2 || quoteBox.top >= signatureBox.bottom - 2;
      return {verticalOverlap, horizontalOverlap, stackedVertically};
    }, quotedText);
    if (!layout) {
      return true;
    }
    return layout.verticalOverlap && layout.horizontalOverlap && !layout.stackedVertically;
  };

  async SelectOption(option) {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(300);
    if (await option.isHidden()) {
      await this.MailOptions.MoreOptionsMenu.click();
    };
    await option.click();
  };

  SelectMailOption = {
    Edit: async () => await this.SelectOption(this.MailOptions.Edit),
    Reply: async () => await this.SelectOption(this.MailOptions.Reply),
    Forward: async () => await this.SelectOption(this.MailOptions.Forward),
    Delete: async () => await this.SelectOption(this.MailOptions.Delete),
    ShowQuotedText: async () => await this.SelectOption(this.MailOptions.ShowQuotedText),
    Move: async () => await this.SelectOption(this.MoreOptionsMenu.Move),
    Tags: async () => await this.SelectOption(this.MoreOptionsMenu.Tags),
    Print: async () => await this.SelectOption(this.MoreOptionsMenu.Print),
    AddFlag: async () => await this.SelectOption(this.MoreOptionsMenu.AddFlag),
    Redirect: async () => await this.SelectOption(this.MoreOptionsMenu.Redirect),
    EditAsNew: async () => await this.SelectOption(this.MoreOptionsMenu.EditAsNew),
    MarkAsSpam: async () => await this.SelectOption(this.MoreOptionsMenu.MarkAsSpam),
    ShowOriginal: async () => await this.SelectOption(this.MoreOptionsMenu.ShowOriginal),
    // DeletePermanently: async () => await this.SelectOption(this.MoreOptionsMenu.DeletePermanently),
    CreateAppointment: async () => await this.SelectOption(this.MoreOptionsMenu.CreateAppointment),
  };

  UserAvailability = {
    CheckYourAvailabilityMsg: this.AppointmentInvitationSections.InviteResponce.locator('text=Check your availability'),
    YouAreAvailableMsg: this.AppointmentInvitationSections.InviteResponce.locator('text=You are available'),
    ChevronDown: this.AppointmentInvitationSections.InviteResponce.locator('button [data-testid*="ChevronDown"]'),
  };
};
