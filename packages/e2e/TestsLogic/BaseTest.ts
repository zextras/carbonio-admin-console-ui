import {test as base, Page, TestInfo} from '@playwright/test';
import {PageManager} from '../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager';
import {APIManager} from '../ApplicationLogic/Application/ApplicationAPILogic/APIManager';
import {AdminPageManager} from '../ApplicationLogic/Admin/AdminUILogic/Pages/AdminPageManager';
import {AdminAPIManager} from '../ApplicationLogic/Admin/AdminApiLogic/AdminAPIManager';
import {promises as fs} from 'fs';
import {ApiLoginMethod} from '../ApplicationLogic/Application/ApplicationAPILogic/BaseAPI';
import {AdminApiLoginMethod} from '../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {allure} from "allure-playwright";

export type TestOptions = {
  domain: string;
};

export const test = base.extend<TestOptions & {pageManager: PageManager, apiManager: APIManager, secondPage: Page, secondPageManager: PageManager, secondApiManager: APIManager, adminPage: Page, adminPageManager: AdminPageManager, adminApiManager: AdminAPIManager}>({
  domain: ['', {option: true}],

  page: async ({browser, domain, baseURL}, use, workerInfo) => {
    let adder;
    switch (workerInfo.project.name) {
    case 'chromium': adder = 0; break;
    case 'firefox': adder = 20; break;
    case 'webkit': adder = 40; break;
    default: adder = 0;
    };

    BaseTest.userForLogin = BaseTest.GetUser(workerInfo.parallelIndex, adder, domain);
    BaseTest.secondUser = BaseTest.GetUser(workerInfo.parallelIndex + 9, adder, domain);
    BaseTest.thirdUser = BaseTest.GetUser(workerInfo.parallelIndex + 10, adder, domain);
    BaseTest.fourthUser = BaseTest.GetUser(workerInfo.parallelIndex + 11, adder, domain);
    BaseTest.baseUrl = baseURL;
    BaseTest.domain = domain;
    const storagesPath = await BaseTest.ApiLogin(BaseTest.userForLogin, 'userForLoginStorageState');
    const page = await browser.newPage({storageState: storagesPath, strictSelectors: false});
    await page.goto('/');
    await use(page);
  },

  secondPage: async ({browser}, use) => {
    const secondStoragesPath = await BaseTest.ApiLogin(BaseTest.secondUser, 'secondUserStorageState');
    const secondPage = await browser.newPage({storageState: secondStoragesPath, strictSelectors: false});
    await secondPage.goto('/');
    await use(secondPage);
  },

  adminPage: async ({browser, baseURL, domain}, use, workerInfo) => {
    BaseTest.baseUrl = baseURL;
    BaseTest.domain = domain;
    BaseTest.baseAdminUrl = baseURL?.slice(0, -1) + ":" + BaseTest.playwrightProjectsData.baseURL.adminPort;
    const user = {
      login: BaseTest.playwrightProjectsData.adminUsers.zextras.login + '@' + domain,
      password: BaseTest.playwrightProjectsData.adminUsers.zextras.password,
    };
    BaseTest.filePath = {
      AdminLogo: `${BaseTest.baseAdminUrl}/static/iris/carbonio-admin-ui/favicon.svg`,
      AdminBackground: `${BaseTest.baseAdminUrl}/static/login/assets/1099ca9c31fcc11aea37559aa18cd1cb.jpg`,
    };
    const storagesPath = await BaseTest.ApiLogin(user, 'adminUserForLoginStorageState', String(workerInfo.parallelIndex));
    const page = await browser.newPage({storageState: storagesPath, strictSelectors: false});
    await page.goto(BaseTest.baseAdminUrl + "/" + BaseTest.playwrightProjectsData.baseURL.adminEndpoint);
    const adminPage = page;
    await use(adminPage);
  },

  pageManager: async ({page}, use) => {
    const pageManager = new PageManager(page);
    await use(pageManager);
  },

  apiManager: async ({page}, use) => {
    const apiManager = new APIManager(page);
    await use(apiManager);
  },

  secondPageManager: async ({secondPage}, use) => {
    const secondPageManager = new PageManager(secondPage);
    await use(secondPageManager);
  },

  secondApiManager: async ({secondPage}, use) => {
    const secondApiManager = new APIManager(secondPage);
    await use(secondApiManager);
  },

  adminPageManager: async ({adminPage}, use) => {
    const adminPageManager = new AdminPageManager(adminPage);
    await use(adminPageManager);
  },

  adminApiManager: async ({adminPage}, use) => {
    const adminApiManager = new AdminAPIManager(adminPage);
    await use(adminApiManager);
  },
});

export class BaseTest {
  static playwrightProjectsData = JSON.parse(JSON.stringify(require('../TestData/PlaywrightProjectsData.json')));
  static baseUrl;
  static baseAdminUrl;
  static domain;
  static userForLogin;
  static secondUser;
  static thirdUser;
  static fourthUser;
  static filePath;

  static getUniquePrefix(testInfo: TestInfo) {
    const match = testInfo.title.match(/\d{2}-\d{2}-\d{2}/);
    const testId = match ? match[0] : null;
    return testId?.replaceAll("-", "",) + new Date().getTime().toString();
  }

  static GetUser(index, adder, domain) {
    index += adder;
    return {
      login: BaseTest.playwrightProjectsData.users.logins[index] + '@' + domain,
      password: BaseTest.playwrightProjectsData.users.password,
    };
  };

  static async ApiLogin(user, nameOfUserForStorageStateFile: string, index = '') {
    const storagesPath = `../TestData/StorageStates/${nameOfUserForStorageStateFile}.json`;
    const userStoragesPath = `TestData/StorageStates/${index + user.login}.json`;
    const domain = BaseTest.baseUrl.replace('https://', '').replace('/', '');
    const storageStatejson = JSON.parse(JSON.stringify(require(storagesPath)));
    if (nameOfUserForStorageStateFile === 'adminUserForLoginStorageState') {
      const authToken = await AdminApiLoginMethod(user.login, user.password);
      storageStatejson.cookies[0].domain = domain;
      storageStatejson.cookies[1].domain = domain;
      storageStatejson.cookies[2].domain = domain;
      storageStatejson.cookies[3].domain = domain;
      storageStatejson.origins[0].origin = BaseTest.baseAdminUrl;
      storageStatejson.cookies[1].value = authToken;
    } else {
      const authTokens = await ApiLoginMethod(user.login, user.password);
      storageStatejson.cookies[0].domain = domain;
      storageStatejson.cookies[1].domain = domain;
      storageStatejson.cookies[2].domain = domain;
      storageStatejson.origins[0].origin = BaseTest.baseUrl;
      storageStatejson.cookies[1].value = authTokens[0];
      storageStatejson.cookies[2].value = authTokens[1];
    };
    const jsonData = JSON.stringify(storageStatejson);
    await fs.writeFile(`./${userStoragesPath}`, jsonData, 'utf8');
    return `./${userStoragesPath}`;
  };

  static doubleTimeout() {
    test.setTimeout(400000);
  };

  static setFeatureSuite = {
    calendars: () => allure.suite('Calendars'),
    chats: () => allure.suite('Chats'),
    chatsWsc: () => allure.suite('ChatsWsc'),
    contacts: () => allure.suite('Contacts'),
    contactGroups: () => allure.suite('Contact Groups'),
    files: () => allure.suite('Files'),
    folders: () => allure.suite('Folders'),
    mails: () => allure.suite('Mails'),
    search: () => allure.suite('Search'),
    login: () => allure.suite('Login'),
    tasks: () => allure.suite('Tasks'),
  };

  static setAdminSuite = {
    dashboard: () => allure.suite('Admin. Dashboard'),
    domains: () => allure.suite('Admin. Domains'),
    storage: () => allure.suite('Admin. Storage'),
    helpCenter: () => allure.suite('Admin. Help Center'),
    mailTransferAgent: () => allure.suite('Admin. Mail Transfer Agent'),
  };

  static setAllureSuite(suite: string) {
    allure.parentSuite(suite);
    suite === 'Smoke' ? allure.severity('blocker') : allure.severity('critical');
  };

  static setSuite = {
    smoke: () => this.setAllureSuite('Smoke'),
    criticalPath: () => this.setAllureSuite('Critical path'),
  };
};
