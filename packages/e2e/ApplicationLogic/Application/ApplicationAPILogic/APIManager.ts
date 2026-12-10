import {Page} from '@playwright/test';
import {MailsAPI} from './Mails/MailsAPI';
import {SettingsTabAPI} from './Settings/SettingsTabAPI';

export class APIManager {
  page: Page;
  mailsAPI;
  settingsTabAPI;

  constructor(page) {
    this.page = page;
    this.mailsAPI = new MailsAPI(this.page);
    this.settingsTabAPI = new SettingsTabAPI(this.page);
  };
};
