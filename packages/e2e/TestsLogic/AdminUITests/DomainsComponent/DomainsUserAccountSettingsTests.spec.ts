import {promises as fs} from 'fs';
import { PageManager } from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager';
import {AdminPageManager} from '../../../ApplicationLogic/Admin/AdminUILogic/Pages/AdminPageManager';
import {test as baseTest, BaseTest} from '../../BaseTest';
import {expect} from '@playwright/test';
import {Page} from '@playwright/test';
import {APIManager} from '../../../ApplicationLogic/Application/ApplicationAPILogic/APIManager';
import { runCleanupWsc } from '../../cleanupHelpers';
import { specialUsers } from '../../specialUsers';
import { notifications } from '../../../ApplicationLogic/Application/appData/appConstants';
import { ensureMailTabReady } from '../../uiHelpers/mailTabHelpers';
import { convertLoginToName } from '../../uiHelpers/userHelpers';

function setDomainAccountSettingsUsers() {
  BaseTest.userForLogin = {
    login: specialUsers.domainAccountSettingsUser,
    password: specialUsers.password,
  };
  BaseTest.secondUser = {
    login: specialUsers.domainAccountSettingsSecondUser,
    password: specialUsers.password,
  };
  BaseTest.thirdUser = {
    login: specialUsers.domainAccountSettingsThirdUser,
    password: specialUsers.password,
  };
}

const test = baseTest.extend<{page: Page, pageManager: PageManager, apiManager: APIManager}>({
  page: async ({browser, domain, baseURL}, use) => {
    setDomainAccountSettingsUsers();
    BaseTest.baseUrl = baseURL;
    BaseTest.domain = domain;
    const context = await browser.newContext({strictSelectors: false});
    const page = await context.newPage();
    await page.goto('/');
    await use(page);
    await context.close();
  },
  pageManager: async ({page}, use) => {
    const pageManager = new PageManager(page);
    await use(pageManager);
  },
  apiManager: async ({page}, use) => {
    const apiManager = new APIManager(page);
    await use(apiManager);
  },
});

test.describe('Admin. Domains - User Account Settings tests. @AdminTests', async () => {
  // The tests change the same three fixed accounts (test157 to test159).
  test.describe.configure({mode: 'default', lock: 'account-settings-users'});

  let dateTimePrefix: string;
  let groupTitle: string;
  let mailSubject: string;
  let mailBody: string;

  const ApiPreferencesToggles = {
    saveToSent: 'zimbraPrefSaveToSent',
  };

  const profileData = {
    phone: '+1234567890',
    mobile: '+0987654321',
    company: 'TestCorp',
    jobTitle: 'QA Engineer',
    country: 'Wonderland',
    city: 'Testville',
    address: '123 Automation Street',
  };

  test.beforeEach(async ({adminPageManager, adminApiManager}, testInfo) => {
    setDomainAccountSettingsUsers();
    runCleanupWsc();
    BaseTest.setAdminSuite.domains();
    dateTimePrefix = BaseTest.getUniquePrefix(testInfo);
    groupTitle = dateTimePrefix + ' Autotest Group Topic';
    mailSubject = BaseTest.getUniquePrefix(testInfo) + ' Autotest Mail Subject';
    mailBody = BaseTest.getUniquePrefix(testInfo) + ' Autotest Mail Body';
    await adminApiManager.accountAPI.restoreAccountConfiguration(BaseTest.userForLogin.login);
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
  });

  test.afterEach(async ({adminPageManager}) => {
    runCleanupWsc();
    await adminPageManager.page.close();
  });

  function sharedGalSearchPrefix(...logins: string[]) {
    const localParts = logins.map((login) => login.split('@')[0]);
    let prefix = localParts[0];
    for (const localPart of localParts.slice(1)) {
      while (prefix && !localPart.startsWith(prefix)) {
        prefix = prefix.slice(0, -1);
      }
    }
    const namePrefix = prefix.replace(/(\D)(\d)/, '$1 $2');
    return namePrefix.charAt(0).toUpperCase() + namePrefix.slice(1);
  }

  async function loginToUserApp(pageManager: PageManager) {
    const storagePath = await BaseTest.ApiLogin(BaseTest.userForLogin, 'userForLoginStorageState');
    const {cookies} = JSON.parse(await fs.readFile(storagePath, 'utf8'));
    await pageManager.page.context().clearCookies();
    await pageManager.page.context().addCookies(cookies);
    await pageManager.page.goto(BaseTest.baseUrl);
    await expect(pageManager.headerMenu.Containers.MainContainer).toBeVisible({timeout: 60000});
  }

  async function saveAccountConfigurationChanges(adminPageManager: AdminPageManager) {
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.changesSavedSucessfully);
    await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();
  }

  test('ATC02-07-01. [Configuration Tab] Verify user cannot create a group chat when the feature is disabled', async ({adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    const configTab = adminPageManager.userNameConfigurationTab;
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    await configTab.disableToggle(configTab.Toggles.groupChats);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.ChatsWsc);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.CreateNewChatWsc();
    await pageManager.newChatsWscModal.selectTwoContactsFromGalSearch(
      sharedGalSearchPrefix(BaseTest.secondUser.login, BaseTest.thirdUser.login),
      BaseTest.secondUser.login,
      BaseTest.thirdUser.login,
    );
    await pageManager.newChatsWscModal.ExpectContactUnchecked(BaseTest.thirdUser.login);
  });

  test('ATC02-07-02. [Configuration Tab] Verify Create a group chat feature can be reenabled for user', async ({adminApiManager, adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.userForLogin.login, "carbonioWscGroupChatCreation");
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.enableToggle(configTab.Toggles.groupChats);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.ChatsWsc);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.CreateNewChatWsc();
    await pageManager.newChatsWscModal.CreateNewGroup(BaseTest.secondUser.login, BaseTest.thirdUser.login, groupTitle);
    await expect(pageManager.sideSecondaryChatsWscMenu.Elements.ConversationItem.locator(`"${groupTitle}"`), 'The created group chat should be visible in the list').toBeVisible();
  });

  test('ATC02-07-03. [Configuration Tab] Verify ChatsWsc tab is not visible for user when "Enable Chat" toggle is off', async ({adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.disableToggle(configTab.Toggles.enableChat);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await expect(pageManager.sideMenu.SideMenuTabs.ChatsWsc, 'ChatsWsc tab should not be visible in the side menu').not.toBeVisible();
  });

  test('ATC02-07-04. [Configuration Tab] Verify "Enable Chat" feature can be reenabled for user', async ({adminApiManager, adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.userForLogin.login, "carbonioFeatureWscEnabled");
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.enableToggle(configTab.Toggles.enableChat);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await expect(pageManager.sideMenu.SideMenuTabs.ChatsWsc, 'ChatsWsc tab should be visible in the side menu').toBeVisible();
  });

  test('ATC02-07-05. [Profile Tab] Fill user profile data and verify it is saved', async ({adminPageManager}) => {
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Profile.click();
    await adminPageManager.userNameProfileTab.Elements.Phone.fill(profileData.phone);
    await adminPageManager.userNameProfileTab.Elements.Mobile.fill(profileData.mobile);
    await adminPageManager.userNameProfileTab.Elements.Company.fill(profileData.company);
    await adminPageManager.userNameProfileTab.Elements.JobTitle.fill(profileData.jobTitle);
    await adminPageManager.userNameProfileTab.Elements.Country.fill(profileData.country);
    await adminPageManager.userNameProfileTab.Elements.City.fill(profileData.city);
    await adminPageManager.userNameProfileTab.Elements.Address.fill(profileData.address);
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.changesSavedSucessfully);
    await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();

    await adminPageManager.page.reload();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Profile.click();
    await expect(adminPageManager.userNameProfileTab.Elements.Phone).toHaveValue(profileData.phone);
    await expect(adminPageManager.userNameProfileTab.Elements.Mobile).toHaveValue(profileData.mobile);
    await expect(adminPageManager.userNameProfileTab.Elements.Company).toHaveValue(profileData.company);
    await expect(adminPageManager.userNameProfileTab.Elements.JobTitle).toHaveValue(profileData.jobTitle);
    await expect(adminPageManager.userNameProfileTab.Elements.Country).toHaveValue(profileData.country);
    await expect(adminPageManager.userNameProfileTab.Elements.City).toHaveValue(profileData.city);
    await expect(adminPageManager.userNameProfileTab.Elements.Address).toHaveValue(profileData.address);
  });

  test('ATC02-07-06. [User Preferences Tab] Verify mail is not saved in Sent folder when "Save to Sent" is disabled', async ({adminPageManager, pageManager}) => {
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.UserPreferences.click();
    const preferencesTab = adminPageManager.userNamePreferencesTab;
    await preferencesTab.disableToggle(preferencesTab.Toggles.saveToSent);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.NewEmail();
    await pageManager.newMail.fill(BaseTest.secondUser.login, mailSubject, mailBody);
    await pageManager.newMail.Buttons.Send.click();
    await pageManager.baseApplicationPage.WaitForNotificationWithTextHiding(notifications.messageSent);
    await pageManager.sideSecondaryMailMenu.MailFolders.Sent.click();
    await expect(pageManager.mailsList.Elements.Letter.locator(`"${mailSubject}"`), 'Mail should not be saved in Sent folder').not.toBeVisible();
  });

  test('ATC02-07-07. [User Preferences Tab] Verify "Save to Sent" feature can be reenabled for user', async ({adminApiManager, adminPageManager, pageManager}) => {
    BaseTest.doubleTimeout();
    await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.userForLogin.login, "zimbraPrefSaveToSent");
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.UserPreferences.click();
    const preferencesTab = adminPageManager.userNamePreferencesTab;
    await preferencesTab.enableToggle(preferencesTab.Toggles.saveToSent);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.NewEmail();
    await pageManager.newMail.fill(BaseTest.secondUser.login, mailSubject, mailBody);
    await pageManager.newMail.Buttons.Send.click();
    await pageManager.baseApplicationPage.WaitForNotificationWithTextHiding(notifications.messageSent);
    await pageManager.sideSecondaryMailMenu.MailFolders.Sent.click();
    await expect(pageManager.mailsList.Elements.Letter.locator(`"${mailSubject}"`), 'Mail should be saved in Sent folder').toBeVisible();
  });

  test('ATC02-07-08. [Configuration Tab] Verify user cannot create a private chat when the feature is disabled', async ({adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.disableToggle(configTab.Toggles.privateChats);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.ChatsWsc);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.CreateNewChatWsc();
    await expect(pageManager.newChatsWscModal.Buttons.Create, 'The "Create" button should not be visible').not.toBeVisible();
  });

  test('ATC02-07-09. [Configuration Tab] Verify "Create a private chat" feature can be reenabled for user', async ({adminApiManager, pageManager, adminPageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.userForLogin.login, "carbonioWscPrivateChatCreation");
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.enableToggle(configTab.Toggles.privateChats);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.ChatsWsc);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.CreateNewChatWsc();
    await pageManager.newChatsWscModal.Elements.Checkbox.first().waitFor();//wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    await pageManager.newChatsWscModal.Textboxes.UserListFilter.pressSequentially(BaseTest.secondUser.login);
    await pageManager.newChatsWscModal.Elements.CheckboxByName(BaseTest.secondUser.login).click();
    await expect(pageManager.newChatsWscModal.Buttons.Create, 'The "Create" button should be enabled').toBeEnabled();
  });

  test('ATC02-07-10. [Configuration Tab] Verify user cant  enable video call if "Enable video calls" toggle is off', async ({adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.disableToggle(configTab.Toggles.enableVideoCalls);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.SideMenuTabs.ChatsWsc.click();
    await expect(pageManager.sideSecondaryChatsWscMenu.Buttons.YourVirtualsRoom, '"Your Virtual Rooms" button should not be visible in the side menu').not.toBeVisible();
    await pageManager.sideMenu.SideMenuTabs.ChatsWsc.click();
    await pageManager.headerMenu.Buttons.NewItemMenu.click();
    await expect(pageManager.headerMenu.NewItemMenu.CreateVirtualRoom, '"New Virtual Room" should be visible in the dropdown menu').not.toBeVisible();
  });

  test('ATC02-07-11. [Configuration Tab] Verify "Enable video calls" feature can be reenabled for user', async ({adminApiManager, adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.userForLogin.login, "carbonioWscVideoCallEnabled");
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.enableToggle(configTab.Toggles.enableVideoCalls);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.SideMenuTabs.ChatsWsc.click();
    await expect(pageManager.sideSecondaryChatsWscMenu.Buttons.YourVirtualsRoom, '"Your Virtual Rooms" button should be visible in the side menu').toBeVisible();
    await pageManager.sideMenu.SideMenuTabs.ChatsWsc.click();
    await pageManager.headerMenu.Buttons.NewItemMenu.click();
    await expect(pageManager.headerMenu.NewItemMenu.CreateVirtualRoom, '"New Virtual Room" should be visible in the dropdown menu').toBeVisible();
  });

  test('ATC02-07-12. [Configuration Tab] Verify user online status is not visible in chat when "Show users online status" toggle is off', async ({adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.disableToggle(configTab.Toggles.showOnlineStatus);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.ChatsWsc);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.CreateNewChatWsc();
    await pageManager.newChatsWscModal.CreateChat(BaseTest.secondUser.login);
    const formattedName = convertLoginToName(BaseTest.secondUser.login);
    await pageManager.sideSecondaryChatsWscMenu.Elements.ConversationItem.locator(`"${formattedName}"`).click();
    await expect(pageManager.chatsWscInfo.Elements.UsersOnlineStatus, 'User online status should be not visible in chat info').not.toBeVisible();
  });

  test('ATC02-07-13. [Configuration Tab]  Verify "Show users online status" feature can be reenabled for user', async ({adminApiManager, adminPageManager, pageManager}) => {
    test.fail(true, "No chat settings in account configuration");
    BaseTest.doubleTimeout();
    await adminApiManager.accountAPI.disableAccountConfigurationToggle(BaseTest.userForLogin.login, "carbonioWscShowUsersPresence");
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.Configuration.click();
    const configTab = adminPageManager.userNameConfigurationTab;
    await configTab.enableToggle(configTab.Toggles.showOnlineStatus);
    await saveAccountConfigurationChanges(adminPageManager);

    await loginToUserApp(pageManager);
    await ensureMailTabReady(pageManager);
    await pageManager.sideMenu.OpenMenuTab(pageManager.sideMenu.SideMenuTabs.ChatsWsc);
    await pageManager.headerMenu.SelectOptionInNewItemMenu.CreateNewChatWsc();
    await pageManager.newChatsWscModal.CreateChat(BaseTest.secondUser.login);
    const formattedName = convertLoginToName(BaseTest.secondUser.login);
    await pageManager.sideSecondaryChatsWscMenu.Elements.ConversationItem.locator(`"${formattedName}"`).click();
    await expect(pageManager.chatsWscInfo.Elements.UsersOnlineStatus, 'User online status should be visible in chat info').toBeVisible();
  });

  test('ATC02-07-14. [General Tab] Verify saving language change for a user', async ({adminPageManager, pageManager}) => {
    BaseTest.doubleTimeout();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.General.click();
    await adminPageManager.userNameGeneralTab.Elements.LanguageDropdown.click();
    await adminPageManager.userNameGeneralTab.DropdownsFields.Language.German.click();
    await adminPageManager.baseAdminPage.ClickAndAwaitNotification(adminPageManager.domainsUserNameModal.Buttons.Save, notifications.changesSavedSucessfully);

    await adminPageManager.page.reload();
    await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
    await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
    await adminPageManager.domainsUserNameModal.Tabs.General.click();
    await expect(adminPageManager.userNameGeneralTab.DropdownsFields.Language.German, 'Language should be changed to German').toBeVisible();
  });

  // test('ATC02-07-15. [General Tab] Verify user account status can be changed to Closed', async ({adminPageManager, pageManager}) => {
  //   BaseTest.doubleTimeout();
  //   await adminPageManager.domainsSideMenu.List.Manage.Accounts.click();
  //   await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
  //   await adminPageManager.domainsUserNameModal.Tabs.General.click();
  //   await adminPageManager.userNameGeneralTab.DropdownsFields.AccountStatus.Active.click();
  //   await adminPageManager.userNameGeneralTab.DropdownsFields.AccountStatus.Closed.click();
  //   await adminPageManager.domainsUserNameModal.Buttons.Save.click();
  //   await adminPageManager.baseAdminPage.WaitForNotificationHiding();
  //   await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();
  //   await expect(adminPageManager.domainsAccountsList.Elements.AccountStatus('Closed')).toBeVisible();
  //   // Restore account status back to Active
  //   await adminPageManager.domainsAccountsList.ChooseAccountName(BaseTest.userForLogin.login);
  //   await adminPageManager.domainsUserNameModal.Tabs.General.click();
  //   await adminPageManager.userNameGeneralTab.DropdownsFields.AccountStatus.Closed.click();
  //   await adminPageManager.userNameGeneralTab.DropdownsFields.AccountStatus.Active.click();
  //   await adminPageManager.domainsUserNameModal.Buttons.Save.click();
  //   await adminPageManager.baseAdminPage.WaitForNotificationHiding();
  //   await adminPageManager.domainsUserNameModal.Buttons.CloseModal.click();
  // });
});
