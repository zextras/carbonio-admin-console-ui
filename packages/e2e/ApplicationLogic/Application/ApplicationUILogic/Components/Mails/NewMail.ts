import { expect } from 'playwright/test';
import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class NewMail extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator(this.InheritedFields.NewItemBoardLocator),
    BeforeYouLeaveContainer: this.page.locator('[data-testid="modal"]'),
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
    FromDropdown: this.page.locator('[data-testid="from-dropdown"]'),
    DropdownPopperList: this.page.locator('[data-testid="dropdown-popper-list"]'),
  };

  bodyIframe = this.page.frameLocator(this.InheritedFields.NewItemBodyIframeLocator).first();

  BoardProperties = {
    ContainerToExpand: this.Containers.MainContainer.locator('[data-testid="resizable-border-n"]'),
  };

  Buttons = {
    Send: this.Containers.MainContainer.locator('"Send"'),
    Save: this.Containers.MainContainer.locator('"Save"'),
    CloseCross: this.Containers.MainContainer.locator('[data-testid*="CloseOutline"]'),
    DeleteDraft: this.Containers.BeforeYouLeaveContainer.locator('"Delete Draft"'),
    ExpandBoard: this.Containers.MainContainer.locator('button:has([data-testid*="Expand"])'),
    ReduceBoard: this.Containers.MainContainer.locator('button:has([data-testid="icon: CollapseOutline"])'),
    Cc: this.Containers.MainContainer.locator('[data-testid="BtnCc"]'),
    Bcc: this.Containers.MainContainer.locator('button >> text=Bcc'),
    MoreOptions: this.Containers.MainContainer.locator('button:has([data-testid$="MoreVertical"])'),
    CloseTab: this.Containers.MainContainer.locator('[data-testid$="Close"]'),
    AddAttachments: this.Containers.MainContainer.locator('[data-testid$="AttachOutline"]'),
    CloseConfirmationWindow: this.page.locator('[data-testid*="CloseOutline"]'),
    OptionsDropdown: this.Containers.MainContainer.locator('[data-testid="options-dropdown-icon"]'),
  };

  FromDropdownElements = {
    SelectedAccountAvatar: this.Containers.FromDropdown.locator('[data-testid="avatar"]'),
    SelectedAccountName: this.Containers.FromDropdown.locator('[data-testid="from-identity-display-name"]'),
    SelectedAccountEmail: this.Containers.FromDropdown.locator('[data-testid="from-identity-address"]'),
    SelectedAccountShevronDown: this.Containers.FromDropdown.locator(`${this.InheritedFields.ChevronDown}`),
    SelectedAccountShevronUp: this.Containers.FromDropdown.locator(`${this.InheritedFields.ChevronUp}`),
  };

  DropdownPopperListElements = {
    DefaultAvatar: this.Containers.DropdownPopperList.locator('"DEFAULT"'),
    PersonAvatar: this.page.locator('//div[text()="New Persona 1"]'),
  };

  TextBox = {
    To: this.Containers.MainContainer.locator('[name="To"]'),
    Cc: this.Containers.MainContainer.locator('[name="Cc"]'),
    Bcc: this.Containers.MainContainer.locator('[name="Bcc"]'),
    Subject: this.Containers.MainContainer.locator('[name="Subject"]'),
    RichTextBody: this.page.locator("[data-testid='MailEditorWrapper'] [data-testid='edit-view-editor']"),
    Body: this.Containers.MainContainer.locator('[data-testid="MailPlainTextEditor"]'),
    BodySize: this.Containers.MainContainer.locator('[data-mce-style*="visibility: hidden; height: 350px;"]'),
  };

  BodyElements = {
    Quote: this.bodyIframe.locator("#tinymce"),
  };

  Elements = {
    ContactBubble: this.Containers.MainContainer.locator('[data-testid="RecipientTo"]'),
    EditorToolbar: this.Containers.MainContainer.locator('.mails-lexical-toolbar'),
    MarkAsImportantIcon: this.Containers.MainContainer.locator('[data-testid$="ArrowUpward"]'),
    RequestReadReceiptIcon: this.Containers.MainContainer.locator('[data-testid$="CheckmarkSquare"]'),
    BoardTab: this.Containers.MainContainer.locator('[data-testid^="board-tab"]'),
    AttachmentFile: (fileName) => this.Containers.MainContainer.locator(`[data-testid^="attachment-container-${fileName}"]`),
    AttachmentFileByName: (fileName) => this.Containers.MainContainer.locator(`[data-testid^="attachment-container-"]:has-text("${fileName}")`),
    DraftSavedNotification: this.Containers.MainContainer.locator('[data-component="Text"]:has-text("Draft saved at")'),
    FieldTo: this.Containers.MainContainer.locator('[data-testid="RecipientTo"]'),
    FileOverSizeErrorMsg: this.Containers.MainContainer.locator('"The message size exceeds the limit. Please convert some attachments to smart links"'),
    FontInToolbar: (fontName: string) => this.Containers.MainContainer.locator(`.mails-lexical-toolbar:has-text("${fontName}")`),
    FontSizeInToolbar: (fontSize: string) => this.Containers.MainContainer.locator(`.mails-lexical-toolbar:has-text("${fontSize}")`),
  };

  Dropdowns = {
    Contacts: {
      Item: this.Containers.DropdownContainer.locator('[value="[object Object]"]'),
    },
    MoreOptions: {
      DisableRichTextEditor: this.Containers.DropdownContainer.locator('"Disable rich text editor"'),
      EnableRichTextEditor: this.Containers.DropdownContainer.locator('"Enable rich text editor"'),
      MarkAsImportant: this.Containers.DropdownContainer.locator('"Mark as important"'),
      MarkAsNotImportant: this.Containers.DropdownContainer.locator('"Mark as not important"'),
      RequestReadReceipt: this.Containers.DropdownContainer.locator('"Request read receipt"'),
      RemoveReadReceiptRequest: this.Containers.DropdownContainer.locator('"Remove read receipt request"'),
      UseCertificateToSign: this.Containers.DropdownContainer.locator(`"Use certificate to sign (S/MIME)"`),
    },
    AddAttachments: {
      AddFromLocal: this.Containers.DropdownContainer.locator('"Add from local"'),
      AddFromFiles: this.Containers.DropdownContainer.locator('"Add from Files"'),
      AddPublicLinkFromFiles: this.Containers.DropdownContainer.locator('"Add public link from Files"'),
      AddContactCard: this.Containers.DropdownContainer.locator('"Add Contact Card"'),
    },
  };

  SelectNewMailOption = {
    DisableRichTextEditor: async () => await this.SelectOption(this.Dropdowns.MoreOptions.DisableRichTextEditor, this.Buttons.MoreOptions),
    EnableRichTextEditor: async () => await this.SelectOption(this.Dropdowns.MoreOptions.EnableRichTextEditor, this.Buttons.MoreOptions),
    MarkAsImportant: async () => await this.SelectOption(this.Dropdowns.MoreOptions.MarkAsImportant, this.Buttons.MoreOptions),
    MarkAsNotImportant: async () => await this.SelectOption(this.Dropdowns.MoreOptions.MarkAsNotImportant, this.Buttons.MoreOptions),
    RequestReadReceipt: async () => await this.SelectOption(this.Dropdowns.MoreOptions.RequestReadReceipt, this.Buttons.MoreOptions),
    RemoveReadReceiptRequest: async () => await this.SelectOption(this.Dropdowns.MoreOptions.RemoveReadReceiptRequest, this.Buttons.MoreOptions),
    Cc: async () => await this.SelectOption(this.Buttons.Cc),
    Bcc: async () => await this.SelectOption(this.Buttons.Bcc),
    AddFromLocal: async () => await this.SelectOption(this.Dropdowns.AddAttachments.AddFromLocal, this.Buttons.AddAttachments),
    AddFromFiles: async () => await this.SelectOption(this.Dropdowns.AddAttachments.AddFromFiles, this.Buttons.AddAttachments),
    AddPublicLinkFromFiles: async () => await this.SelectOption(this.Dropdowns.AddAttachments.AddPublicLinkFromFiles, this.Buttons.AddAttachments),
    AddContactCard: async () => await this.SelectOption(this.Dropdowns.AddAttachments.AddContactCard, this.Buttons.AddAttachments),
  };

  async fill(to: string, subject: string, body: string) {
    await this.ClickOnToTexbox();
    await this.TextBox.To.fill(to);
    await this.TextBox.Subject.click();
    await this.TextBox.Subject.fill(subject);
    await this.Containers.MainContainer.locator(`"${subject}"`).waitFor();
    await this.TextBox.RichTextBody.click();
    await this.TextBox.RichTextBody.fill(body);
  };

  async SelectOption(option, dropdown?) {
    await this.TextBox.Subject.waitFor();
    if (dropdown) {
      await dropdown.click();
    };
    await option.click();
  };

  async ClickOnToTexbox() {
    await this.Containers.MainContainer.locator('"To"').click();
  };

  async WaitForDraftSavedNotification() {
    await this.Elements.DraftSavedNotification.waitFor();
  };

  async fillReplyBody(body: string) {
    await this.TextBox.RichTextBody.click();
    await this.TextBox.RichTextBody.press('Enter');
    await this.page.keyboard.insertText(body);
  };

  async fillNewMailWithSignature(to: string, subject: string) {
    await this.ClickOnToTexbox();
    await this.TextBox.To.fill(to);
    await this.TextBox.Subject.fill(subject);
    await this.TextBox.RichTextBody.click();
  };

  async saveDraftAndClose() {
    await this.Buttons.Save.click();
    await this.WaitForDraftSavedNotification();
    await this.Buttons.CloseCross.click();
  };

  async GetElementPosition() {
    const locator = await this.page.frameLocator('iframe').locator('.signature-div');
    await locator.focus();
    const elementPosition = await this.page.$eval('iframe', async (iframe) => {
      const element = await iframe.contentDocument.querySelector('.signature-div');
      const position = await element.getBoundingClientRect();
      return {
        x: position.x,
        y: position.y,
      };
    });
    return elementPosition;
  };

  async selectUseCertificateToSign() {
    await this.Buttons.OptionsDropdown.click();
    await this.Dropdowns.MoreOptions.UseCertificateToSign.click();
    await this.WaitForDraftSavedNotification();
  }
};
