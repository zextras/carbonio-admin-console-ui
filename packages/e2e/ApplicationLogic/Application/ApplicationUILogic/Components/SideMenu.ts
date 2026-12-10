import {BaseApplicationPage} from '../Pages/BaseApplicationPage';

export class SideMenu extends BaseApplicationPage {
  constructor(page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[data-testid="SideMenuContainer"]'),
  };

  Buttons = {
    HideBoard: this.Containers.MainContainer.locator('button:has([data-testid$="BoardCollapse"])'),
    OpenBoard: this.Containers.MainContainer.locator('button:has([data-testid$="BoardOpen"])'),
  };

  SideMenuTabs = {
    Mail: this.Containers.MainContainer.locator('[data-testid*="MailModOutline"]'),
    Calendar: this.Containers.MainContainer.locator('[data-testid*="CalendarModOutline"]'),
    Contacts: this.Containers.MainContainer.locator('[data-testid*="ContactsModOutline"]').first(),
    ContactGroups: this.Containers.MainContainer.locator('[data-testid="icon: ListOutline"]'),
    Chats: this.Containers.MainContainer.locator('[data-testid*="TeamOutline"] >> nth=0'),
    ChatsWsc: this.Containers.MainContainer.locator('[data-testid="icon: WscOutline"] >> nth=0'),
    Files: this.Containers.MainContainer.locator('[data-testid*="DriveOutline"]'),
    Tasks: this.Containers.MainContainer.locator('[data-testid*="CheckmarkCircle2Outline"]'),
    Search: this.Containers.MainContainer.locator('[data-testid*="SearchModOutline"]'),
    Settings: this.Containers.MainContainer.locator('[data-testid*="SettingsModOutline"]'),
    BoardCollapse: this.Containers.MainContainer.locator('[data-testid="icon: BoardCollapse"]'),
    BoardOpen: this.Containers.MainContainer.locator('[data-testid="icon: BoardOpen"]'),
  };

  Icons = {
    UnreadMessageIconChatsWsc: (count) => this.Containers.MainContainer
      .locator('button:has([data-testid="icon: WscOutline"])')
      .locator('[data-testid="badge-counter"]')
      .getByText(count, {exact: true}),
    UnreadMessageIconMails: (count) => this.Containers.MainContainer.locator(`[data-testid="badge-counter"]:has-text("${count}")`).first(),
};

  async OpenMenuTab(tab) {
    await tab.click({timeout: 20000});// perfomance issue - starting page is loaded longer than previously
    if (tab === this.SideMenuTabs.Calendar) {
      await this.page.locator('[data-testid="accordion-item"]:has([data-testid="avatar"]) [data-testid="icon: ChevronDown"]').click();
    };
  };
};
