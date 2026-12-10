import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class MailsList extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[data-testid="list-wrapper"]'),
    MailContextMenuContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Elements = {
    Letter: this.Containers.MainContainer.locator('[data-testid*="ConversationListItem"], [data-testid*="MessageListItem"]'),
  };

  MailConversationElements = {
    Buttons: {
      ChevronDown: (mail) => this.Containers.MainContainer
        .locator('[data-testid*="ConversationListItem"]')
        .filter({has: this.page.locator(`[data-testid="Subject"]`, {hasText: mail})})
        .locator('[data-testid="ToggleExpand"]')
        .first(),
      SortingDropDown: this.page.locator('[data-testid="sorting-dropdown"]'),
    },
    UnreadMessageIcon: (mail) => this.Containers.MainContainer.locator('[data-testid*="ConversationListItem"] [data-testid*="FolderBadge"]').first(),
    SentMail: this.Elements.Letter.locator('[data-testid*="hover-container"]'),
    UnreadMail: this.Elements.Letter.locator('[data-testid="UnreadIcon"]'),
    MailInConversationUnreadIcon: this.Containers.MainContainer.locator('[data-testid*="MessageListItem"]').first().locator('[data-testid="UnreadIcon"]'),
    UnreadStackOfMail: this.Containers.MainContainer.locator(
      '[data-testid*="ConversationListItem"] [data-testid="FolderBadge"], [data-testid*="conversation-list-item-"] [data-testid="UnreadIcon"]',
    ),
    ReadMail: this.Elements.Letter.locator('[data-testid="ReadIcon"]'),
    ReplyMail: this.Elements.Letter.locator('[data-testid="RepliedIcon"]'),
    ForwardedMail: this.Elements.Letter.locator('[data-testid="ForwardedIcon"]'),
    ListOfExpandedMessages: this.Elements.Letter.locator('[data-testid*="ConversationExpander"]'),
    SentIcon: this.Elements.Letter.locator('"Sent"'),
    DraftIcon: this.Elements.Letter.locator('"Drafts"'),
    MessageListItem: this.Containers.MainContainer.locator('[data-testid*="ConversationListItem"]'),
    ReplyButton: this.Elements.Letter.locator('[data-testid*="UndoOutline"]'),
    MailSubjectList: this.Elements.Letter.locator('[data-testid="Subject"]'),
  };

  SelectionModeElements = {
    ActivateSelectionMode: this.Containers.MainContainer.locator('[data-testid="icon: CheckmarkSquare"]'),
    SelectAllButton: this.Containers.MainContainer.locator('"SELECT all"'),
    DeleteButton: this.Containers.MainContainer.locator('[data-testid="icon: DeletePermanentlyOutline"]').nth(0),
    ArchiveButton: this.Containers.MainContainer.locator('[data-testid="icon: ArchiveOutline"]').nth(0),
  };

  async OpenSortingDropDown() {
    await this.MailConversationElements.Buttons.SortingDropDown.click();
  };

  async OpenMail(mailSubject) {
    await this.page.waitForTimeout(200);
    await this.Elements.Letter.locator(`div:has-text("${mailSubject}")`).first().click();
    await this.page.waitForTimeout(1000);
    if (!await this.MailConversationElements.UnreadMail.isVisible()) {
      await this.Elements.Letter.locator(`div:has-text("${mailSubject}")`).first().click();
    }
  };

  async OpenContextMenuAndSelectOption(mailSubject, option) {
    await this.Elements.Letter.locator(`"${mailSubject}"`).click({button: 'right'});
    await this.page.waitForTimeout(1000);
    if (!await option.isVisible()) {
      await this.Elements.Letter.locator(`"${mailSubject}"`).click({button: 'right'});
    }
    await option.click();
  };

  async setTag(tagName: string, mailSubject: string) {
    await this.Elements.Letter.locator(`"${mailSubject}"`).click({button: 'right'});
    await this.page.waitForTimeout(1000);
    if (!await this.MailContextMenuOptions.Tags.isVisible()) {
      await this.Elements.Letter.locator(`"${mailSubject}"`).click({button: 'right'});
    }
    await this.MailContextMenuOptions.Tags.hover();
    await this.MailContextMenuOptions.TagCheckbox(tagName).click();
  } 

  MailContextMenuOptions = {
    MarkAsUnread: this.Containers.MailContextMenuContainer.locator('"Mark as unread"'),
    MarkAsRead: this.Containers.MailContextMenuContainer.locator('"Mark as read"'),
    AddFlag: this.Containers.MailContextMenuContainer.locator('"Add flag"'),
    RemoveFlag: this.Containers.MailContextMenuContainer.locator('"Remove flag"'),
    Tags: this.Containers.MailContextMenuContainer.locator('"Tag"'),
    TagCheckbox: (tagName: string) => this.page.locator(`[data-testid="dropdown-item"]:has-text("${tagName}") [data-testid="checkbox"]`),
    MarkAsSpam: this.Containers.MailContextMenuContainer.locator('"Mark as spam"'),
    NotSpam: this.Containers.MailContextMenuContainer.locator('"Not spam"'),
    Print: this.Containers.MailContextMenuContainer.locator('"Print"'),
    ShowOriginal: this.Containers.MailContextMenuContainer.locator('"Show original"'),
    Reply: this.Containers.MailContextMenuContainer.locator('"Reply"'),
    ReplyAll: this.Containers.MailContextMenuContainer.locator('"Reply all"'),
    Forward: this.Containers.MailContextMenuContainer.locator('"Forward"'),
    EditAsNew: this.Containers.MailContextMenuContainer.locator('"Edit as new"'),
    Edit: this.Containers.MailContextMenuContainer.locator('"Edit"'),
    Send: this.Containers.MailContextMenuContainer.locator('"Send"'),
    Redirect: this.Containers.MailContextMenuContainer.locator('"Redirect"'),
    Delete: this.Containers.MailContextMenuContainer.locator('"Delete"'),
    OpenInNewTab: this.Containers.MailContextMenuContainer.locator('"Open in a new tab"'),
    Archive: this.Containers.MailContextMenuContainer.locator('"Archive"'),
    Move: this.Containers.MailContextMenuContainer.locator('"Move"'),
  };

  SelectMailContextMenuOption = {
    MarkAsUnread: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.MarkAsUnread),
    MarkAsRead: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.MarkAsRead),
    AddFlag: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.AddFlag),
    RemoveFlag: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.RemoveFlag),
    Tags: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Tags),
    MarkAsSpam: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.MarkAsSpam),
    NotSpam: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.NotSpam),
    Print: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Print),
    ShowOriginal: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.ShowOriginal),
    Reply: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Reply),
    ReplyAll: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.ReplyAll),
    Forward: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Forward),
    EditAsNew: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.EditAsNew),
    Edit: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Edit),
    Send: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Send),
    Redirect: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Redirect),
    Delete: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Delete),
    OpenInNewTab: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.OpenInNewTab),
    Archive: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Archive),
    Move: async (mailSubject) => await this.OpenContextMenuAndSelectOption(mailSubject, this.MailContextMenuOptions.Move),
  };

  SortingDropDownElements = {
    AscendingOrDescendingOrder: this.page.getByText(/^(Ascending|Descending) order$/),
    Unread: this.page.getByText('Unread', {exact: true}),
    Important: this.page.getByText('Important', {exact: true}),
    Flagged: this.page.getByText('Flagged', {exact: true}),
    Attachment: this.page.getByText('Attachment', {exact: true}),
    From: this.page.getByText('From', {exact: true}),
    Date: this.page.getByText('Date (Default)', {exact: true}),
    Subject: this.page.getByText('Subject', {exact: true}),
  };

  async ChooseAnElement(element) {
    await element.click();
  };

  ChooseSorting = {
    AscendingOrDescendingOrder: async () => await this.ChooseAnElement(this.SortingDropDownElements.AscendingOrDescendingOrder),
    Unread: async () => await this.ChooseAnElement(this.SortingDropDownElements.Unread),
    Important: async () => await this.ChooseAnElement(this.SortingDropDownElements.Important),
    Flagged: async () => await this.ChooseAnElement(this.SortingDropDownElements.Flagged),
    Attachment: async () => await this.ChooseAnElement(this.SortingDropDownElements.Attachment),
    From: async () => await this.ChooseAnElement(this.SortingDropDownElements.From),
    Date: async () => await this.ChooseAnElement(this.SortingDropDownElements.Date),
    Subject: async () => await this.ChooseAnElement(this.SortingDropDownElements.Subject),
  };
};
