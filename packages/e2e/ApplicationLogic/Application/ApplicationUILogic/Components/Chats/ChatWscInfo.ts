import {Page} from '@playwright/test';
import {BaseApplicationPage} from '../../Pages/BaseApplicationPage';

export class ChatWscInfo extends BaseApplicationPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MembersContainer: this.page.locator('[data-testid="members_list"]'),
    BackgroundContainer: this.page.locator('[data-testid="background_container"]'),
  };

  Buttons = {
    MuteNotifications: this.page.locator('[data-testid="action"] [data-component="Text"]:text-is("Mute notifications")'),
    ActivateNotifications: this.page.locator('[data-testid="action"] [data-component="Text"]:text-is("Activate notifications")'),
    EditDetails: this.page.locator('[data-testid="action"] [data-component="Text"]:text-is("Edit details")'),
    AddNewMembers: this.page.locator('[data-testid="action"] [data-component="Text"]:text-is("Add new members")'),
    DeleteGroup: this.page.locator('[data-testid="action"] [data-component="Text"]:text-is("Delete Group")'),
    ClearHistory: this.page.locator('[data-testid="action"] [data-component="Text"]:text-is("Clear history")'),
    LeaveGroup: (memberUsername) => this.Containers.MembersContainer.locator(`div:has-text("${memberUsername}")`).locator('[data-testid*="LogOut"]'),
    RemoveMemberWithUserName: (memberUsername) => this.Containers.MembersContainer.locator(`div:has-text("${memberUsername}")`).locator('[data-testid*="Trash2Outline"]'),
    MakeUserWhithNameModerator: (memberUsername) => this.Containers.MembersContainer.locator(`div:has-text("${memberUsername}")`).locator('[data-testid*="Crown"]'),
    ClearSearch: this.page.locator('[data-testid*="BackspaceOutline"]'),
    Search: this.page.locator('//*[@data-testid="icon: BackspaceOutline"]/following::*[@data-testid="icon: Search"]').first(),
  };

  TextBoxes = {
    SearchForMembersField: this.page.locator('[name="Search members"]'),
    SearchMessages: this.page.locator('[name="Search messages"]'),
  };
  
  Tabs = {
    Actions: this.page.locator('[data-testid="infoPanelTabBar"] [data-testid="tab0"]'),
    Members: this.page.locator('[data-testid="infoPanelTabBar"] [data-testid="tab1"]'),
    MediaGallery: this.page.locator('[data-testid="infoPanelTabBar"] [data-testid="tab2"]'),
  }

  Elements = {
    Member: (memberName: string) => this.Containers.MembersContainer.locator(`[data-component="Text"]:text-is("${memberName}")`),
    InfoPanelTitle: (title: string) => this.Containers.BackgroundContainer.locator(`[data-component="Text"]:text-is("${title}")`),
    SearchedMessage: (message: string) => this.page.locator(`//*[@data-testid="icon: BackspaceOutline"]/following::*[@data-component="Text" and contains(., "${message}")]`),
    UsersOnlineStatus: this.Containers.BackgroundContainer.locator(`div[data-component="Text"] >> text=/Last seen|Online|Offline/i`),
    ActionsTabForChat: this.page.locator('[data-testid="actionsTabContent"]'),
    SearchedMessageTitle: this.page.locator('[data-component="Text"]:has-text("Search messages")'),
  };
};
