import {type Browser, expect, type Page} from '@playwright/test';
import {clickAndAwaitNotification, openAdminTab} from '../../../ApplicationLogic/Admin/adminActions';
import {accountApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/AccountAPI';
import {baseAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/BaseAdminAPI';
import {cosApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/CosApi';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsAccountsList} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAccountsList';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsUserNameModal} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsUserNameModal';
import {userNameConfigurationTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameConfigurationTab';
import {userNameGeneralTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameGeneralTab';
import {userNamePreferencesTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNamePreferencesTab';
import {userNameProfileTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameProfileTab';
import {userNameSecurityTab} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/UserNameSecurityTab';
import {fieldErrors, notifications} from '../../../ApplicationLogic/Application/appData/appConstants';
import {mailsApi, SENT_FOLDER_ID} from '../../../ApplicationLogic/Application/ApplicationAPILogic/Mails/MailsAPI';
import {headerMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {mailsList} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/MailsList';
import {newMail} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/NewMail';
import {sideSecondaryMailMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/Mails/SideSecondaryMailMenu';
import {sideMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/SideMenu';
import {test as base, type Account, type Accounts, type Server} from '../../fixtures';
import {signInAs, userStorageState, userTokens} from '../../sessions';
import {EndUserAppLoadTimeout, MailDeliveryTimeout} from '../../timeouts';
import {ensureMailTabReady} from '../../uiHelpers/mailTabHelpers';
import {uniquePrefix} from '../../uniquePrefix';
import {AccountConfigHidesChatAndFiles} from '../knownIssues';

const GB = 1024 ** 3;

// The tests change the worker's own accounts (testAccounts.ts) and put each one's configuration back to its
// defaults around themselves, so they run in parallel like the tests of the other files.
// Their end-user page starts without a login; loginToUserApp() signs it in when a test needs it.
const test = base.extend<{limitedCos: {id: string; name: string}}>({
  userPage: async ({browser}, use) => {
    const context = await browser.newContext({strictSelectors: false});
    const page = await context.newPage();
    await page.goto('/');
    await use(page);
    await context.close();
  },
  // A COS with a total quota of 3 GB. Afterwards accounts.user gets back the COS it had.
  limitedCos: async ({adminPage, server, accounts}, use, testInfo) => {
    const api = cosApi(adminPage, server.domain);
    const account = accountApi(adminPage, server.domain);
    // The server stores COS names in lowercase.
    const name = `autotestcos${uniquePrefix(testInfo)}`;
    const accountCosId = await account.getAccountAttribute(accounts.user.login, 'zimbraCOSId');
    await api.createCos(name, 'Autotest COS with a total quota', '');
    await api.setTotalQuota(name, 3 * GB);
    await use({id: await api.getCosIdByName(name), name});
    await account.setAccountAttribute(accounts.user.login, 'zimbraCOSId', accountCosId);
    await api.deleteTotalQuota(name);
    await api.deleteCos(name);
  },
});

// The mails app opens the Sent folder (id 5) at .../folder/5.
const SENT_FOLDER_URL = /\/folder\/5(?:[/?#]|$)/;

async function loginToUserApp(userPage: Page, server: Server, accounts: Accounts): Promise<void> {
  await signInAs(userPage, server, accounts.user);
  await expect(headerMenu(userPage).mainContainer, 'The end-user app should be loaded').toBeVisible({
    timeout: EndUserAppLoadTimeout,
  });
}

// Runs mail API calls for the account over a session of its own: userPage is signed out until the test logs in.
async function withMailsApi(
  browser: Browser,
  server: Server,
  account: Account,
  action: (api: ReturnType<typeof mailsApi>) => Promise<void>,
) {
  const page = await browser.newPage({storageState: userStorageState(server, await userTokens(server, account))});
  try {
    await action(mailsApi(page));
  } finally {
    await page.context().close();
  }
}

async function saveAccountConfigurationChanges(adminPage: Page): Promise<void> {
  const modal = domainsUserNameModal(adminPage);
  await clickAndAwaitNotification(adminPage, modal.saveButton, notifications.changesSavedSucessfully);
  await modal.backButton.click();
}

test.describe('Admin. Domains - User Account Settings tests.', () => {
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
    mailSubject = uniquePrefix(testInfo) + ' Autotest Mail Subject';
    mailBody = uniquePrefix(testInfo) + ' Autotest Mail Body';
    await accountApi(adminPage, server.domain).restoreAccountConfiguration(accounts.user.login);
    await openAdminTab(adminPage, 'domains');
    await domainsSideMenu(adminPage).selectDomain(server.domain);
  });

  // The worker's accounts are also those of the other files that run on this worker: leave accounts.user as
  // beforeEach expects to find it, and remove the mail a test sent, from the sender's and the recipient's mailbox.
  test.afterEach(async ({adminPage, browser, server, accounts}) => {
    await accountApi(adminPage, server.domain).restoreAccountConfiguration(accounts.user.login);
    for (const account of [accounts.user, accounts.second]) {
      await withMailsApi(browser, server, account, (api) => api.deleteMessages(`subject:"${mailSubject}"`));
    }
  });

  test('ATC02-07-04. [Configuration Tab] Verify "Enable Chat" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
    test.fail(true, AccountConfigHidesChatAndFiles);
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
    await modal.backButton.click();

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
    browser,
  }) => {
    // The Sent folder of the worker's own account starts empty, so at the end its empty state shows the list loaded.
    await withMailsApi(browser, server, accounts.user, (api) => api.emptyFolder(SENT_FOLDER_ID));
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
    await compose.send();

    // The recipient getting the mail proves it was sent; only then does an empty Sent folder mean anything.
    await expect
      .poll(() => mailsApi(secondUserPage).countMessages(`in:inbox subject:"${mailSubject}"`), {
        message: 'The recipient should receive the mail',
        timeout: MailDeliveryTimeout,
      })
      .toBe(1);
    expect(
      await mailsApi(userPage).countMessages(`in:sent subject:"${mailSubject}"`),
      'The Sent folder should have no copy of the mail',
    ).toBe(0);

    await sideSecondaryMailMenu(userPage).sentFolder.click();
    await expect(userPage, 'The Sent folder should be open').toHaveURL(SENT_FOLDER_URL);
    const list = mailsList(userPage);
    await expect(list.emptySentFolder, 'The Sent folder should be shown empty').toBeVisible();
    await expect(list.letterWithSubject(mailSubject), 'Mail should not be listed in the Sent folder').toBeHidden();
  });

  test('ATC02-07-07. [User Preferences Tab] Verify "Save to Sent" feature can be reenabled for user', async ({
    adminPage,
    userPage,
    server,
    accounts,
  }) => {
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
    await compose.send();
    // The copy lands in Sent within moments of the send response: wait for it over SOAP before the folder opens.
    await expect.poll(() => mailsApi(userPage).countMessages(`in:sent subject:"${mailSubject}"`)).toBe(1);
    await sideSecondaryMailMenu(userPage).sentFolder.click();
    await expect(
      mailsList(userPage).letterWithSubject(mailSubject),
      'Mail should be saved in Sent folder',
    ).toBeVisible();
  });

  test('ATC02-07-14. [General Tab] Verify saving language change for a user', async ({adminPage, accounts}) => {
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
    // The editor has its own address: closed, the reload lands on the list instead of reopening it.
    await modal.backButton.click();

    await adminPage.reload();
    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.generalTab.click();
    await expect(general.languageDropdown, 'Language should be changed to German').toContainText('German - Deutsch');
  });

  test('ATC02-07-15. [Security Tab] Type a user recovery email. It should be saved', async ({
    adminPage,
    server,
    accounts,
  }, testInfo) => {
    const recoveryEmail = `${uniquePrefix(testInfo)}recovery@example.com`.toLowerCase();
    const menu = domainsSideMenu(adminPage);
    const accountsList = domainsAccountsList(adminPage);
    const modal = domainsUserNameModal(adminPage);
    const security = userNameSecurityTab(adminPage);

    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.securityTab.click();
    // Key by key, as an admin types: the address is not valid until it is complete.
    await security.recoveryEmail.pressSequentially(recoveryEmail);
    await expect(security.recoveryEmail).toHaveValue(recoveryEmail);
    await saveAccountConfigurationChanges(adminPage);

    await expect
      .poll(() =>
        accountApi(adminPage, server.domain).getAccountAttribute(
          accounts.user.login,
          'zimbraPrefPasswordRecoveryAddress',
        ),
      )
      .toBe(recoveryEmail);
    await adminPage.reload();
    await menu.accountsItem.click();
    await accountsList.chooseAccountName(accounts.user.login);
    await modal.securityTab.click();
    await expect(security.recoveryEmail).toHaveValue(recoveryEmail);
  });

  test('ATC02-07-16. [Security Tab] Clear the user recovery email. It should be removed', async ({
    adminPage,
    server,
    accounts,
  }) => {
    const api = accountApi(adminPage, server.domain);
    const security = userNameSecurityTab(adminPage);
    await api.setAccountAttribute(
      accounts.user.login,
      'zimbraPrefPasswordRecoveryAddress',
      'recovery@example.com',
    );

    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await domainsUserNameModal(adminPage).securityTab.click();
    await expect(security.recoveryEmail).toHaveValue('recovery@example.com');
    await security.recoveryEmail.clear();
    await expect(security.recoveryEmail).toHaveValue('');
    await saveAccountConfigurationChanges(adminPage);

    await expect
      .poll(() => api.getAccountAttribute(accounts.user.login, 'zimbraPrefPasswordRecoveryAddress'))
      .toBe('');
  });

  test('ATC02-07-17. [Profile Tab] Save an invalid phone, then correct it. Nothing should be saved until it is valid', async ({
    adminPage,
    server,
    accounts,
  }) => {
    const api = accountApi(adminPage, server.domain);
    const modal = domainsUserNameModal(adminPage);
    const profile = userNameProfileTab(adminPage);

    await domainsSideMenu(adminPage).accountsItem.click();
    await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
    await modal.profileTab.click();
    await profile.company.fill(profileData.company);
    await profile.phone.fill('+39 abc');
    await expect(profile.phone, 'The phone should stay as typed').toHaveValue('+39 abc');
    await modal.saveButton.click();
    await expect(profile.phone, 'The refused save should focus the phone').toBeFocused();
    await expect(profile.phone, 'The phone should say why nothing was saved').toHaveAccessibleDescription(
      fieldErrors.invalidPhoneNumber,
    );
    expect(await api.getAccountAttribute(accounts.user.login, 'company'), 'The company should not be saved').toBe('');

    await profile.phone.fill(profileData.phone);
    await clickAndAwaitNotification(adminPage, modal.saveButton, notifications.changesSavedSucessfully);
    await expect.poll(() => api.getAccountAttribute(accounts.user.login, 'telephoneNumber')).toBe(profileData.phone);
    await expect.poll(() => api.getAccountAttribute(accounts.user.login, 'company')).toBe(profileData.company);
  });

  // The domain quota is both what the account inherits and the most it can have, so no other test may change it.
  test.describe('Total quota', {lock: 'domain-quota'}, () => {
    async function clearQuotas(adminPage: Page, server: Server, accounts: Accounts): Promise<void> {
      await accountApi(adminPage, server.domain).deleteTotalQuota(accounts.user.login);
      await deleteAdminApi(adminPage, server).deleteDomainQuota(server.domain);
    }

    // The console has read the domain before the test sets a quota, so it is reloaded first.
    async function openGeneralTab(adminPage: Page, accounts: Accounts): Promise<void> {
      await adminPage.reload();
      await domainsSideMenu(adminPage).accountsItem.click();
      await domainsAccountsList(adminPage).chooseAccountName(accounts.user.login);
      await domainsUserNameModal(adminPage).generalTab.click();
    }

    test.beforeEach(async ({adminPage, server, accounts}) => {
      await clearQuotas(adminPage, server, accounts);
    });

    test.afterEach(async ({adminPage, server, accounts}) => {
      await clearQuotas(adminPage, server, accounts);
    });

    test('ATC02-07-18. [General Tab] Clear an inherited total quota and save. The inherited quota should be shown again', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const {totalQuota} = userNameGeneralTab(adminPage);
      await baseAdminApi(adminPage, server.domain).setDomainQuotaLimit(10 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota, 'The account should inherit the domain quota').toHaveValue('10');

      await totalQuota.clear();
      await expect(totalQuota).toHaveValue('');
      await clickAndAwaitNotification(
        adminPage,
        domainsUserNameModal(adminPage).saveButton,
        notifications.changesSavedSucessfully,
      );

      expect(await accountApi(adminPage, server.domain).getTotalQuota(accounts.user.login)).toEqual({
        type: 'limited',
        value: 10 * GB,
        source: 'domain',
      });
      await expect(totalQuota, 'The inherited quota should be back without a reload').toHaveValue('10');
    });

    test('ATC02-07-19. [General Tab] Add decimals to a total quota of 1.5 GB. The typed quota should be saved', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const api = accountApi(adminPage, server.domain);
      const {totalQuota} = userNameGeneralTab(adminPage);
      await api.setTotalQuota(accounts.user.login, 1.5 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota).toHaveValue('1.5');

      await totalQuota.press('End');
      await totalQuota.pressSequentially('625');
      await expect(totalQuota, 'The field should show what was typed').toHaveValue('1.5625');
      await clickAndAwaitNotification(
        adminPage,
        domainsUserNameModal(adminPage).saveButton,
        notifications.changesSavedSucessfully,
      );

      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: 1.5625 * GB, source: 'account'});
    });

    test('ATC02-07-20. [General Tab] Revert the total quota of the account and save. The COS quota should be inherited', async ({
      adminPage,
      server,
      accounts,
      limitedCos,
    }) => {
      const api = accountApi(adminPage, server.domain);
      const {totalQuota, revertTotalQuotaButton} = userNameGeneralTab(adminPage);
      await api.setAccountAttribute(accounts.user.login, 'zimbraCOSId', limitedCos.id);
      await api.setTotalQuota(accounts.user.login, 5 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota, 'The account should have its own quota').toHaveValue('5');

      await revertTotalQuotaButton.hover();
      await expect(
        adminPage.getByText('The inherited value was: 3', {exact: true}),
        'The tooltip should announce the COS quota',
      ).toBeVisible();
      await revertTotalQuotaButton.click();
      await expect(totalQuota).toHaveValue('');
      await clickAndAwaitNotification(
        adminPage,
        domainsUserNameModal(adminPage).saveButton,
        notifications.changesSavedSucessfully,
      );

      await expect(totalQuota, 'The COS quota should be shown without a reload').toHaveValue('3');
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: 3 * GB, source: 'cos'});
    });

    test('ATC02-07-21. [General Tab] Move an account to a COS with a total quota. The COS quota should be shown', async ({
      adminPage,
      server,
      accounts,
      limitedCos,
    }) => {
      const api = accountApi(adminPage, server.domain);
      const {totalQuota, chooseCos} = userNameGeneralTab(adminPage);
      // Makes the quota inherited before the move differ from the COS one, whatever the default COS has.
      await baseAdminApi(adminPage, server.domain).setDomainQuotaLimit(10 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota, 'The account should inherit the domain quota').toHaveValue('10');

      await chooseCos(limitedCos.name);
      await clickAndAwaitNotification(
        adminPage,
        domainsUserNameModal(adminPage).saveButton,
        notifications.changesSavedSucessfully,
      );

      await expect(totalQuota, 'The COS quota should be shown without a reload').toHaveValue('3');
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: 3 * GB, source: 'cos'});
    });

    test('ATC02-07-22. [General Tab] Turn the unlimited quota on, then off. Each choice should be saved', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const api = accountApi(adminPage, server.domain);
      const {saveButton} = domainsUserNameModal(adminPage);
      const {totalQuota, unlimitedQuotaSwitch} = userNameGeneralTab(adminPage);
      await api.setTotalQuota(accounts.user.login, 5 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota).toHaveValue('5');
      await expect(unlimitedQuotaSwitch).not.toBeChecked();

      await unlimitedQuotaSwitch.click();
      await clickAndAwaitNotification(adminPage, saveButton, notifications.changesSavedSucessfully);
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'unlimited', source: 'account'});

      await adminPage.reload();
      await expect(unlimitedQuotaSwitch, 'The saved unlimited quota should be shown').toBeChecked();
      await unlimitedQuotaSwitch.click();
      await expect(totalQuota, 'A limited quota should start from 1 GB').toHaveValue('1');
      await clickAndAwaitNotification(adminPage, saveButton, notifications.changesSavedSucessfully);
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: GB, source: 'account'});
    });

    test('ATC02-07-23. [General Tab] Save another field of an account with a quota over the domain limit. The account should keep its quota', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const api = accountApi(adminPage, server.domain);
      await api.setTotalQuota(accounts.user.login, 20 * GB);
      await baseAdminApi(adminPage, server.domain).setDomainQuotaLimit(10 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(
        userNameGeneralTab(adminPage).totalQuota,
        'The domain limit should cap the quota of the account',
      ).toHaveValue('10');

      await domainsUserNameModal(adminPage).profileTab.click();
      await userNameProfileTab(adminPage).company.fill(profileData.company);
      await clickAndAwaitNotification(
        adminPage,
        domainsUserNameModal(adminPage).saveButton,
        notifications.changesSavedSucessfully,
      );

      await expect.poll(() => api.getAccountAttribute(accounts.user.login, 'company')).toBe(profileData.company);
      // The server reports the lower of the two limits, so the account's own shows only without the domain one.
      await deleteAdminApi(adminPage, server).deleteDomainQuota(server.domain);
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: 20 * GB, source: 'account'});
    });

    test('ATC02-07-24. [General Tab] Save a total quota over the domain limit, then correct it. Nothing should be saved until it is valid', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const api = accountApi(adminPage, server.domain);
      const {generalTab, profileTab, saveButton} = domainsUserNameModal(adminPage);
      const {totalQuota} = userNameGeneralTab(adminPage);
      await baseAdminApi(adminPage, server.domain).setDomainQuotaLimit(10 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota).toHaveValue('10');
      await profileTab.click();
      await userNameProfileTab(adminPage).company.fill(profileData.company);
      await generalTab.click();

      await totalQuota.fill('20');
      await saveButton.click();
      await expect(totalQuota, 'The refused save should focus the quota').toBeFocused();
      await expect(totalQuota, 'The quota should say why nothing was saved').toHaveAccessibleDescription(
        fieldErrors.quotaExceedsDomainLimit(10),
      );
      expect(
        await api.getAccountAttribute(accounts.user.login, 'company'),
        'The valid change should not be saved without the quota',
      ).toBe('');

      await totalQuota.fill('8');
      await clickAndAwaitNotification(adminPage, saveButton, notifications.changesSavedSucessfully);
      await expect.poll(() => api.getAccountAttribute(accounts.user.login, 'company')).toBe(profileData.company);
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: 8 * GB, source: 'account'});
    });

    test('ATC02-07-25. [General Tab] Save a total quota of 1.1 GB. It should be stored in whole bytes and shown as 1.1', async ({
      adminPage,
      server,
      accounts,
    }) => {
      const api = accountApi(adminPage, server.domain);
      const {totalQuota} = userNameGeneralTab(adminPage);
      await api.setTotalQuota(accounts.user.login, 5 * GB);
      await openGeneralTab(adminPage, accounts);
      await expect(totalQuota).toHaveValue('5');

      await totalQuota.fill('1.1');
      await clickAndAwaitNotification(
        adminPage,
        domainsUserNameModal(adminPage).saveButton,
        notifications.changesSavedSucessfully,
      );
      await expect
        .poll(() => api.getTotalQuota(accounts.user.login))
        .toEqual({type: 'limited', value: 1_181_116_006, source: 'account'});

      await adminPage.reload();
      await expect(totalQuota, 'The field should show what was typed').toHaveValue('1.1');
    });
  });
});
