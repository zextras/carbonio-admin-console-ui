import {expect, type Page} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsUserNameModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsUserNameModal';
import {userNameConfigurationTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameConfigurationTab';
import {userNameGeneralTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameGeneralTab';
import {userNamePreferencesTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNamePreferencesTab';
import {userNameProfileTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameProfileTab';
import {notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {mailsApi} from '../../../ApplicationLogic/Application/ApplicationAPILogic/Mails/MailsAPI';
import {chatWscInfo} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Chats/ChatWscInfo';
import {newChatsWscModal} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Chats/Modals/NewChatsWscModal';
import {sideSecondaryChatsWscMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Chats/SideSecondaryChatsWscMenu';
import {headerMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {mailsList} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/MailsList';
import {newMail} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/NewMail';
import {sideSecondaryMailMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import {sideMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {waitForNotificationWithTextHidden} from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/BaseApplicationPage';
import {adminSuite} from '../../allure';
import {runCleanupWsc} from '../../cleanupHelpers';
import {test as base, type Accounts, type Server} from '../../fixtures';
import {signInAs} from '../../sessions';
import {specialUsers} from '../../specialUsers';
import {ensureMailTabReady} from '../../uiHelpers/mailTabHelpers';
import {convertLoginToName} from '../../uiHelpers/userHelpers';
import {uniquePrefix} from '../../uniquePrefix';
import {AccountConfigHidesChatAndFiles} from '../knownIssues';

// The tests change three fixed accounts (test157 to test159): they replace the worker's accounts.
// Their end-user page starts without a login; loginToUserApp() signs it in when a test needs it.
const test = base.extend({
  accounts: async ({}, use) => {
    const fixed = (login: string) => ({login, password: specialUsers.password});
    await use({
      user: fixed(specialUsers.domainAccountSettingsUser),
      second: fixed(specialUsers.domainAccountSettingsSecondUser),
      third: fixed(specialUsers.domainAccountSettingsThirdUser),
    });
  },

  userPage: async ({browser}, use) => {
    const context = await browser.newContext({strictSelectors: false});
    const page = await context.newPage();
    await page.goto('/');
    await use(page);
    await context.close();
  },
});

// The mails app opens the Sent folder (id 5) at .../folder/5.
const SENT_FOLDER_URL = /\/folder\/5(?:[/?#]|$)/;

function sharedGalSearchPrefix(...logins: Array<string>): string {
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

async function loginToUserApp(userPage: Page, server: Server, accounts: Accounts): Promise<void> {
  await signInAs(userPage, server, accounts.user);
  await expect(headerMenu(userPage).mainContainer).toBeVisible({timeout: 60000});
}

// The shell loads a module only when the user's feature attribute allows it, and requests every module it loads
// at the same time (carbonio-shell-ui src/boot/app/load-apps.ts). Records the chats module's requests.
function recordChatsModuleRequests(page: Page): Array<string> {
  const requests: Array<string> = [];
  page.on('request', (request) => {
    if (request.url().includes('/static/iris/carbonio-ws-collaboration-ui/')) {
      requests.push(request.url());
    }
  });
  return requests;
}

// The chats module reads its feature switches from this response and renders the Virtual Rooms button and the
// users' online status from them (carbonio-ws-collaboration-ui src/MainApp.tsx getCapabilities,
// src/chats/views/DefaultUserSidebarView.tsx, MemberComponentInfo.tsx).
async function chatsCapabilities(page: Page): Promise<Record<string, unknown>> {
  const response = await page.waitForResponse((candidate) =>
    candidate.url().includes('/services/chats/users/capabilities'),
  );
  return response.json();
}

async function saveAccountConfigurationChanges(adminPage: Page): Promise<void> {
  const modal = domainsUserNameModal(adminPage);
  await clickAndAwaitNotification(adminPage, modal.saveButton, notifications.changesSavedSucessfully);
  await modal.closeModalButton.click();
}

test.describe('Admin. Domains - User Account Settings tests. @AdminTests', () => {
  // The tests change the same three fixed accounts (test157 to test159).
  test.describe.configure({mode: 'default', lock: 'account-settings-users'});

  let dateTimePrefix: string;
  let groupTitle: string;
  let mailSubject: string;
  let mailBody: string;

  const profileData = {
    phone: '+1234567890',
    mobile: '+0987654321',
    company: 'TestCorp',
    jobTitle: 'QA Engineer',
    country: 'Wonderland',
    city: 'Testville',
    address: '123 Automation Street',
  };

  test.beforeEach(async ({adminPage, server, accounts}, testInfo) => {
    runCleanupWsc(server, accounts.user);
    adminSuite('domains');
    dateTimePrefix = uniquePrefix(testInfo);
    groupTitle = dateTimePrefix + ' Autotest Group Topic';
    mailSubject = uniquePrefix(testInfo) + ' Autotest Mail Subject';
    mailBody = uniquePrefix(testInfo) + ' Autotest Mail Body';
    await accountApi(adminPage, server.domain).restoreAccountConfiguration(accounts.user.login);
    await openAdminTab(adminPage, 'domains');
    await domainsSideMenu(adminPage).selectDomain(server.domain);
  });

  test.afterEach(({server, accounts}) => {
    runCleanupWsc(server, accounts.user);
  });

  test('ATC02-07-01. [Configuration Tab] Verify user cannot create a group chat when the feature is disabled', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.disableToggle(configTab.groupChatsSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.chatsWscTab);
    await headerMenu(userPage).selectCreateNewChatWsc();
    const modal = newChatsWscModal(userPage);
    await modal.selectTwoContactsFromGalSearch(
      sharedGalSearchPrefix(accounts.second.login, accounts.third.login),
      accounts.second.login,
      accounts.third.login,
    );
    // The first contact is added, then the dialog reports the limit: a chat without group creation takes one member.
    await expect(
      modal.addedUser(convertLoginToName(accounts.second.login)),
      'The first contact should be added to the chat',
    ).toBeVisible();
    await expect(modal.maxMembersReachedMessage, 'No more contacts should be accepted').toBeVisible();
    await modal.expectContactUnchecked(accounts.third.login);
  });

  test('ATC02-07-02. [Configuration Tab] Verify Create a group chat feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
      accounts.user.login,
      'carbonioWscGroupChatCreation',
    );
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.enableToggle(configTab.groupChatsSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.chatsWscTab);
    await headerMenu(userPage).selectCreateNewChatWsc();
    await newChatsWscModal(userPage).createNewGroup(accounts.second.login, accounts.third.login, groupTitle);
    await expect(
      sideSecondaryChatsWscMenu(userPage).conversationItem.locator(`"${groupTitle}"`),
      'The created group chat should be visible in the list',
    ).toBeVisible();
  });

  test('ATC02-07-03. [Configuration Tab] Verify ChatsWsc tab is not visible for user when "Enable Chat" toggle is off', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.disableToggle(configTab.enableChatSwitch);
    await saveAccountConfigurationChanges(adminPage);

    const chatsModuleRequests = recordChatsModuleRequests(userPage);
    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    // The other modules' icons show that the shell has requested every module it loads, so a chats module that
    // was not requested will never add its icon.
    const nav = sideMenu(userPage);
    for (const icon of ['CalendarModOutline', 'ContactsModOutline', 'DriveOutline']) {
      await expect(nav.moduleIcon(icon), `The ${icon} module should be in the side menu`).toBeVisible();
    }
    expect(chatsModuleRequests, 'The chats module should not be loaded').toEqual([]);
    await expect(nav.chatsWscTab, 'ChatsWsc tab should not be visible in the side menu').toHaveCount(0);
  });

  test('ATC02-07-04. [Configuration Tab] Verify "Enable Chat" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
      accounts.user.login,
      'carbonioFeatureWscEnabled',
    );
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.enableToggle(configTab.enableChatSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    await expect(
      sideMenu(userPage).chatsWscTab,
      'ChatsWsc tab should be visible in the side menu',
    ).toBeVisible();
  });

  test('ATC02-07-05. [Profile Tab] Fill user profile data and verify it is saved', async ({adminPage, accounts}) => {
    test.setTimeout(400_000);
    const menu = domainsSideMenu(adminPage);
    const accountsList = domainsAccountsList(adminPage);
    const modal = domainsUserNameModal(adminPage);
    const profile = userNameProfileTab(adminPage);

    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.profileTab.click();
    await profile.phone.fill(profileData.phone);
    await profile.mobile.fill(profileData.mobile);
    await profile.company.fill(profileData.company);
    await profile.jobTitle.fill(profileData.jobTitle);
    await profile.country.fill(profileData.country);
    await profile.city.fill(profileData.city);
    await profile.address.fill(profileData.address);
    await clickAndAwaitNotification(adminPage, modal.saveButton, notifications.changesSavedSucessfully);
    await modal.closeModalButton.click();

    await adminPage.reload();
    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.profileTab.click();
    await expect(profile.phone).toHaveValue(profileData.phone);
    await expect(profile.mobile).toHaveValue(profileData.mobile);
    await expect(profile.company).toHaveValue(profileData.company);
    await expect(profile.jobTitle).toHaveValue(profileData.jobTitle);
    await expect(profile.country).toHaveValue(profileData.country);
    await expect(profile.city).toHaveValue(profileData.city);
    await expect(profile.address).toHaveValue(profileData.address);
  });

  test('ATC02-07-06. [User Preferences Tab] Verify mail is not saved in Sent folder when "Save to Sent" is disabled', async ({
    adminPage,
    userPage,
    secondUserPage,
    server,
    accounts,
  }) => {
    test.setTimeout(400_000);
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).userPreferencesTab.click();
    const preferencesTab = userNamePreferencesTab(adminPage);
    await preferencesTab.disableToggle(preferencesTab.saveToSentSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    await headerMenu(userPage).selectNewEmail();
    const compose = newMail(userPage);
    await compose.fill(accounts.second.login, mailSubject, mailBody);
    await compose.sendButton.click();
    await waitForNotificationWithTextHidden(userPage, notifications.messageSent);

    // The recipient getting the mail proves it was sent; only then does an empty Sent folder mean anything.
    await expect
      .poll(() => mailsApi(secondUserPage).countMessages(`in:inbox subject:"${mailSubject}"`), {
        message: 'The recipient should receive the mail',
        timeout: 60_000,
      })
      .toBe(1);
    expect(
      await mailsApi(userPage).countMessages(`in:sent subject:"${mailSubject}"`),
      'The Sent folder should have no copy of the mail',
    ).toBe(0);

    await sideSecondaryMailMenu(userPage).sentFolder.click();
    await expect(userPage, 'The Sent folder should be open').toHaveURL(SENT_FOLDER_URL);
    await expect(
      mailsList(userPage).letter.locator(`"${mailSubject}"`),
      'Mail should not be listed in the Sent folder',
    ).not.toBeVisible();
  });

  test('ATC02-07-07. [User Preferences Tab] Verify "Save to Sent" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.setTimeout(400_000);
    await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
      accounts.user.login,
      'zimbraPrefSaveToSent',
    );
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).userPreferencesTab.click();
    const preferencesTab = userNamePreferencesTab(adminPage);
    await preferencesTab.enableToggle(preferencesTab.saveToSentSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    await headerMenu(userPage).selectNewEmail();
    const compose = newMail(userPage);
    await compose.fill(accounts.second.login, mailSubject, mailBody);
    await compose.sendButton.click();
    await waitForNotificationWithTextHidden(userPage, notifications.messageSent);
    await sideSecondaryMailMenu(userPage).sentFolder.click();
    await expect(
      mailsList(userPage).letter.locator(`"${mailSubject}"`),
      'Mail should be saved in Sent folder',
    ).toBeVisible();
  });

  test('ATC02-07-08. [Configuration Tab] Verify user cannot create a private chat when the feature is disabled', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.disableToggle(configTab.privateChatsSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.chatsWscTab);
    await headerMenu(userPage).selectCreateNewChatWsc();
    const modal = newChatsWscModal(userPage);
    // Without private chats the dialog only creates groups ("New Group" instead of "Create").
    await expect(modal.checkbox.first(), 'The dialog should list the contacts').toBeVisible();
    await expect(modal.newGroupButton, 'The dialog should offer to create a group').toBeVisible();
    await expect(modal.createButton, 'The "Create" button should not be visible').not.toBeVisible();
  });

  test('ATC02-07-09. [Configuration Tab] Verify "Create a private chat" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
      accounts.user.login,
      'carbonioWscPrivateChatCreation',
    );
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.enableToggle(configTab.privateChatsSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.chatsWscTab);
    await headerMenu(userPage).selectCreateNewChatWsc();
    const modal = newChatsWscModal(userPage);
    // wait until list of contacts is loaded in dialog to make sure that further filtration will work correctly
    await modal.checkbox.first().waitFor();
    await modal.userListFilterInput.pressSequentially(accounts.second.login);
    await modal.checkboxByName(accounts.second.login).click();
    await expect(modal.createButton, 'The "Create" button should be enabled').toBeEnabled();
  });

  test('ATC02-07-10. [Configuration Tab] Verify user cant  enable video call if "Enable video calls" toggle is off', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.disableToggle(configTab.enableVideoCallsSwitch);
    await saveAccountConfigurationChanges(adminPage);

    const capabilities = chatsCapabilities(userPage);
    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    expect((await capabilities).videoCallEnabled, 'Video calls should be disabled for the user').toBe(false);
    const nav = sideMenu(userPage);
    await nav.chatsWscTab.click();
    const chats = sideSecondaryChatsWscMenu(userPage);
    await expect(
      chats.conversationItem.first().or(chats.emptyListMessage),
      'The Chats panel should be open',
    ).toBeVisible();
    await expect(
      chats.yourVirtualRoomsButton,
      '"Your Virtual Rooms" button should not be visible in the side menu',
    ).toHaveCount(0);
    await nav.chatsWscTab.click();
    const header = headerMenu(userPage);
    await header.newItemMenuButton.click();
    await expect(header.createWscChatOption, 'The New menu should be open').toBeVisible();
    await expect(
      header.createVirtualRoomOption,
      '"New Virtual Room" should not be in the dropdown menu',
    ).not.toBeVisible();
  });

  test('ATC02-07-11. [Configuration Tab] Verify "Enable video calls" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
      accounts.user.login,
      'carbonioWscVideoCallEnabled',
    );
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.enableToggle(configTab.enableVideoCallsSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    const nav = sideMenu(userPage);
    await nav.chatsWscTab.click();
    await expect(
      sideSecondaryChatsWscMenu(userPage).yourVirtualRoomsButton,
      '"Your Virtual Rooms" button should be visible in the side menu',
    ).toBeVisible();
    await nav.chatsWscTab.click();
    const header = headerMenu(userPage);
    await header.newItemMenuButton.click();
    await expect(
      header.createVirtualRoomOption,
      '"New Virtual Room" should be visible in the dropdown menu',
    ).toBeVisible();
  });

  test('ATC02-07-12. [Configuration Tab] Verify user online status is not visible in chat when "Show users online status" toggle is off', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.disableToggle(configTab.showOnlineStatusSwitch);
    await saveAccountConfigurationChanges(adminPage);

    const capabilities = chatsCapabilities(userPage);
    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    expect((await capabilities).showUsersPresence, 'Online status should be hidden from the user').toBe(false);
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.chatsWscTab);
    await headerMenu(userPage).selectCreateNewChatWsc();
    await newChatsWscModal(userPage).createChat(accounts.second.login);
    const formattedName = convertLoginToName(accounts.second.login);
    await sideSecondaryChatsWscMenu(userPage).conversationItem.locator(`"${formattedName}"`).click();
    const info = chatWscInfo(userPage);
    await expect(info.backgroundContainer, 'The chat info should show the other user').toContainText(formattedName);
    await expect(info.usersOnlineStatus, 'User online status should be not visible in chat info').toHaveCount(0);
  });

  test('ATC02-07-13. [Configuration Tab]  Verify "Show users online status" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
    test.setTimeout(400_000);
    await accountApi(adminPage, server.domain).disableAccountConfigurationToggle(
      accounts.user.login,
      'carbonioWscShowUsersPresence',
    );
    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).configurationTab.click();
    const configTab = userNameConfigurationTab(adminPage);
    await configTab.enableToggle(configTab.showOnlineStatusSwitch);
    await saveAccountConfigurationChanges(adminPage);

    await loginToUserApp(userPage, server, accounts);
    await ensureMailTabReady(userPage);
    const nav = sideMenu(userPage);
    await nav.openMenuTab(nav.chatsWscTab);
    await headerMenu(userPage).selectCreateNewChatWsc();
    await newChatsWscModal(userPage).createChat(accounts.second.login);
    const formattedName = convertLoginToName(accounts.second.login);
    await sideSecondaryChatsWscMenu(userPage).conversationItem.locator(`"${formattedName}"`).click();
    await expect(
      chatWscInfo(userPage).usersOnlineStatus,
      'User online status should be visible in chat info',
    ).toBeVisible();
  });

  test('ATC02-07-14. [General Tab] Verify saving language change for a user', async ({adminPage, accounts}) => {
    test.setTimeout(400_000);
    const menu = domainsSideMenu(adminPage);
    const accountsList = domainsAccountsList(adminPage);
    const modal = domainsUserNameModal(adminPage);
    const general = userNameGeneralTab(adminPage);

    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.generalTab.click();
    await general.languageDropdown.click();
    await general.languageGermanOption.click();
    await clickAndAwaitNotification(adminPage, modal.saveButton, notifications.changesSavedSucessfully);

    await adminPage.reload();
    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.generalTab.click();
    await expect(general.languageDropdown, 'Language should be changed to German').toContainText('German - Deutsch');
  });
});
