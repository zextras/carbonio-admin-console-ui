import {test as base, type Page} from '@playwright/test';
import projectsData from '../TestData/PlaywrightProjectsData.json';
import {hideDevTools} from './devServer';
import {adminStorageState, adminToken, userStorageState, userTokens} from './sessions';
import {accountsForWorker} from './testAccounts';

export type TestOptions = {
  domain: string;
};

export type Account = {
  login: string;
  password: string;
};

// The three accounts a worker logs in with. `user` is the one the tests act on most.
export type Accounts = {
  user: Account;
  second: Account;
  third: Account;
};

export type Server = {
  // Address of the end-user app, e.g. https://localhost/
  baseUrl: string;
  // Address of the admin server, e.g. https://localhost:6071 (no trailing slash): SOAP calls,
  // logins and the files the server hosts.
  adminUrl: string;
  // Where the browser opens the admin console (no trailing slash): adminUrl, or the Vite dev
  // server when ADMIN_UI_URL is set (pnpm e2e:dev), which proxies everything else to adminUrl.
  adminUiUrl: string;
  // Mail domain of the accounts
  domain: string;
  adminLogoUrl: string;
  adminBackgroundUrl: string;
};

type Fixtures = TestOptions & {
  server: Server;
  admin: Account;
  accounts: Accounts;
  adminPage: Page;
  userPage: Page;
  secondUserPage: Page;
  openEndUserLogin: () => Promise<Page>;
};

export const test = base.extend<Fixtures>({
  // Mail domain of the test accounts; set in playwright.config.ts.
  domain: ['', {option: true}],

  server: async ({baseURL, domain}, use) => {
    const baseUrl = baseURL ?? '';
    const adminUrl = `${baseUrl.replace(/\/$/, '')}:${projectsData.baseURL.adminPort}`;
    await use({
      baseUrl,
      adminUrl,
      adminUiUrl: process.env.ADMIN_UI_URL?.replace(/\/$/, '') ?? adminUrl,
      domain,
      adminLogoUrl: `${adminUrl}/static/iris/carbonio-admin-ui/favicon.svg`,
      adminBackgroundUrl: `${adminUrl}/static/login/assets/1099ca9c31fcc11aea37559aa18cd1cb.jpg`,
    });
  },

  // The account the admin console is opened with.
  admin: async ({server}, use) => {
    await use({
      login: `${projectsData.adminUsers.zextras.login}@${server.domain}`,
      password: projectsData.adminUsers.zextras.password,
    });
  },

  // Three accounts of this worker's own (see testAccounts.ts). A spec file that needs fixed
  // accounts overrides this fixture with test.extend.
  accounts: async ({domain}, use, workerInfo) => {
    await use(accountsForWorker(workerInfo.parallelIndex, domain));
  },

  // The admin console, logged in. Closed when the test is over.
  adminPage: async ({browser, server, admin}, use) => {
    const token = await adminToken(server, admin);
    const page = await browser.newPage({
      baseURL: server.adminUiUrl,
      storageState: adminStorageState(server, token),
      strictSelectors: false,
    });
    await hideDevTools(page, server);
    await page.goto(`/${projectsData.baseURL.adminEndpoint}`);
    await use(page);
    await page.context().close();
  },

  // The end-user app, logged in as accounts.user. Closed when the test is over.
  userPage: async ({browser, server, accounts}, use) => {
    const tokens = await userTokens(server, accounts.user);
    const page = await browser.newPage({
      storageState: userStorageState(server, tokens),
      strictSelectors: false,
    });
    await page.goto('/');
    await use(page);
    await page.context().close();
  },

  // The end-user app in a second browser context, logged in as accounts.second.
  secondUserPage: async ({browser, server, accounts}, use) => {
    const tokens = await userTokens(server, accounts.second);
    const page = await browser.newPage({
      storageState: userStorageState(server, tokens),
      strictSelectors: false,
    });
    await page.goto('/');
    await use(page);
    await page.context().close();
  },

  // Opens the end-user login page in a new, logged-out context. The test calls it when the page should load,
  // after changing what it shows; the contexts it opened are closed when the test is over, failed or not.
  openEndUserLogin: async ({browser}, use) => {
    const pages: Array<Page> = [];
    await use(async () => {
      const page = await browser.newPage();
      pages.push(page);
      await page.goto('/');
      return page;
    });
    for (const page of pages) {
      await page.context().close();
    }
  },
});
