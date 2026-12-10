import {Page} from '@playwright/test';
import {LoginPage} from './LoginPage';
import {BaseApplicationPage} from './BaseApplicationPage';
import {HeaderMenu} from '../Components/HeaderMenu';
import {NewMail} from '../Components/Mails/NewMail';
import {SideMenu} from '../Components/SideMenu';
import {SideSecondaryMailMenu} from '../Components/Mails/SideSecondaryMailMenu';
import {MailsList} from '../Components/Mails/MailsList';
import {Calendar} from '../Components/Calendars/Calendar';
import {SideSecondaryChatsWscMenu} from '../Components/Chats/SideSecondaryChatsWscMenu';
import {NewChatsWscModal} from '../Components/Chats/Modals/NewChatsWscModal';
import {ChatWscInfo} from '../Components/Chats/ChatWscInfo';
import {SideSecondarySettingsMenu} from '../Components/Settings/SideSecondarySettingsMenu';
import {SettingsTab} from '../Components/Settings/SettingsTab';
import {SettingsStorage} from '../Components/Settings/SettingsStorage';

export class PageManager {
  page: Page;
  loginPage;
  baseApplicationPage;
  headerMenu;
  sideMenu;
  newMail;
  sideSecondaryMailMenu;
  mailsList;
  calendar;
  sideSecondaryChatsWscMenu;
  chatsWscInfo;
  sideSecondarySettingsMenu;
  settingsTab;
  settingsStorage;

  constructor(page) {
    this.page = page;
    this.loginPage = new LoginPage(page);
    this.baseApplicationPage = new BaseApplicationPage(page);
    this.headerMenu = new HeaderMenu(page);
    this.sideMenu = new SideMenu(page);
    this.newMail = new NewMail(page);
    this.sideSecondaryMailMenu = new SideSecondaryMailMenu(page);
    this.mailsList = new MailsList(page);
    this.calendar = new Calendar(page);
    this.sideSecondaryChatsWscMenu = new SideSecondaryChatsWscMenu(page);
    this.chatsWscInfo = new ChatWscInfo(page);
    this.sideSecondarySettingsMenu = new SideSecondarySettingsMenu(page);
    this.settingsTab = new SettingsTab(page);
    this.settingsStorage = new SettingsStorage(page);
  };
};
