import {expect} from '@playwright/test';
import {openAdminTab, waitForNotificationHidden} from '../../../ApplicationLogic/Admin/adminActions';
import {resetApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/ResetAPI';
import {deleteAdminApi} from '../../../ApplicationLogic/Admin/AdminApiLogic/DeleteAdminAPI';
import {domainsAuth} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsAuth';
import {domainsDetailsMailboxQuota} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsDetailsMailboxQuota';
import {domainsDetailsSaml} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsDetailsSAML';
import {setDomainTheme} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsDetailsWhitelabelSettings';
import {domainsSideMenu} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsSideMenu';
import {domainsVirtualHostsAndCertificates} from '../../../ApplicationLogic/Admin/AdminUILogic/Components/Domains/DomainsVirtualHostsAndCertificates';
import {settingsTabApi} from '../../../ApplicationLogic/Application/ApplicationAPILogic/Settings/SettingsTabAPI';
import {headerMenu} from '../../../ApplicationLogic/Application/ApplicationUILogic/Components/HeaderMenu';
import {loginPage, openEndUserLoginPage} from '../../../ApplicationLogic/Application/ApplicationUILogic/Pages/LoginPage';
import {test as base} from '../../fixtures';
import {reloadAndExpectEndUserDarkTheme, setEndUserDarkModeViaSettings} from '../../uiHelpers/darkModeHelpers';
import {uniquePrefix} from '../../uniquePrefix';
import {DarkModeOverriddenByUserPreference, KnownIssueTimeout} from '../knownIssues';

const test = base.extend({
  adminPage: async ({adminPage, server}, use) => {
    await openAdminTab(adminPage, 'domains');
    await domainsSideMenu(adminPage).selectDomain(server.domain);
    await use(adminPage);
  },
});

test.describe('Admin. Domains Details tests. @AdminTests', () => {
  let text: string;
  let virtualHostName: string;
  const GBNumber = '10';

  test.beforeEach(({server}, testInfo) => {
    text = uniquePrefix(testInfo) + ' Autotest Text';
    virtualHostName = 'vh' + uniquePrefix(testInfo) + '.' + server.domain;
  });

  // These tests change the theme of the test domain and check it in the end-user app.
  // DomainsGlobalTests changes the same theme, so both groups share the lock.
  test.describe('White-label theme', {lock: 'white-label'}, () => {
    // The end-user dark mode is reset too (as in DomainsGlobalTests): ATC02-02-08 switches it on, and a
    // leftover dark mode would make the dark mode checks report the user's setting, not the domain's.
    test.beforeEach(async ({adminPage, userPage, server, accounts}) => {
      await resetApi(adminPage, server.domain).resetDomainTheme();
      await settingsTabApi(userPage).settingsTabApi(accounts.user.login, 'disabled');
      await userPage.reload();
    });

    test.afterEach(async ({adminPage, userPage, server, accounts}) => {
      await resetApi(adminPage, server.domain).resetDomainTheme();
      await settingsTabApi(userPage).settingsTabApi(accounts.user.login, 'disabled');
    });

    test('ATC02-02-01. Details: Enable a domain dark mode. Dark mode should be visible. @AdminTests', async ({
      adminPage,
      userPage,
    }) => {
      test.setTimeout(400_000);
      test.fail(true, DarkModeOverriddenByUserPreference);
      await setDomainTheme(adminPage, 'darkModeEnabled');
      await reloadAndExpectEndUserDarkTheme(userPage, true);
    });

    test('ATC02-02-02. Details: Disable a domain dark mode. Dark mode should not be visible. @AdminTests', async ({
      adminPage,
      userPage,
      server,
    }) => {
      test.setTimeout(400_000);
      await resetApi(adminPage, server.domain).enableDomainDarkMode();
      // The console keeps the theme it loaded with the page: reload, so the form starts from dark mode on.
      await adminPage.reload();
      await setDomainTheme(adminPage, 'darkModeDisabled');
      await reloadAndExpectEndUserDarkTheme(userPage, false);
    });

    test('ATC02-02-03. Details: Add browser tab title for end-user. New title should be visible on web browser tab. @AdminTests', async ({
      adminPage,
      userPage,
    }) => {
      test.setTimeout(400_000);
      await setDomainTheme(adminPage, 'title', text);
      await userPage.reload();
      await userPage.waitForLoadState('domcontentloaded');
      await headerMenu(userPage).mainLogo.waitFor({timeout: 20000});
      await expect(userPage).toHaveTitle(text);
    });

    test('ATC02-02-04. Details: Add copyright information text for end-user. New text should be visible at the bottom of login form. @AdminTests', async ({
      adminPage,
      userPage,
      browser,
    }) => {
      test.setTimeout(400_000);
      await setDomainTheme(adminPage, 'copyrightsInformation', text);
      await userPage.waitForLoadState('domcontentloaded');
      const endUserLogin = await openEndUserLoginPage(browser);
      await expect(
        loginPage(endUserLogin).formText(text),
        'New copyright text should be visible',
      ).toBeVisible();
      await endUserLogin.close();
    });

    test('ATC02-02-05. Details: Add light mode logo for end-user Login Page. New logo should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      browser,
      server,
    }) => {
      test.setTimeout(400_000);
      await setDomainTheme(adminPage, 'lightLoginLogo', server.adminLogoUrl);
      await userPage.waitForLoadState('domcontentloaded');
      const endUserLogin = await openEndUserLoginPage(browser);
      await expect(
        loginPage(endUserLogin).formLogo(server.adminLogoUrl),
        'New logo should be visible',
      ).toBeVisible();
      await endUserLogin.close();
    });

    test('ATC02-02-06. Details: Add light mode logo for end-user WebApp. New logo should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      server,
    }) => {
      test.setTimeout(400_000);
      await setDomainTheme(adminPage, 'lightWebAppLogo', server.adminLogoUrl);
      await userPage.reload();
      await expect(
        headerMenu(userPage).logo(server.adminLogoUrl),
        'New logo should be visible',
      ).toBeVisible();
    });

    test('ATC02-02-08. Details: Add dark mode logo for end-user WebApp. New logo should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      server,
    }) => {
      test.setTimeout(400_000);
      await resetApi(adminPage, server.domain).enableDomainDarkMode();
      await setDomainTheme(adminPage, 'darkWebAppLogo', server.adminLogoUrl);
      // The end-user dark mode is switched through Settings, as in ATC02-03-06: the zappDarkreaderMode property
      // alone does not switch the theme of a loaded app. afterEach switches it back over SOAP.
      await setEndUserDarkModeViaSettings(userPage, 'enabled');
      await expect(
        headerMenu(userPage).logo(server.adminLogoUrl),
        'The dark mode logo should be visible in dark mode',
      ).toBeVisible();
    });

    test('ATC02-02-09. Details: Add light mode background for end-user Login Page. New background should be visible. @AdminTests', async ({
      adminPage,
      userPage,
      browser,
      server,
    }) => {
      test.setTimeout(400_000);
      await setDomainTheme(adminPage, 'lightLoginBackground', server.adminBackgroundUrl);
      await userPage.waitForLoadState('domcontentloaded');
      const endUserLogin = await openEndUserLoginPage(browser);
      await expect(
        loginPage(endUserLogin).mainContainer,
        'New background should be visible',
      ).toHaveCSS('background-image', `url("${server.adminBackgroundUrl}")`);
      await endUserLogin.close();
    });
  });

  // Once the known issue is fixed, this saves the quota of the test domain, which the Domain Storage Quota
  // tests in DomainsTests change too.
  test.describe('Mailbox quota', {lock: 'domain-quota'}, () => {
    // The test domain has no quota before and after the test, as in the quota tests of DomainsTests.
    test.beforeEach(async ({adminPage, server}) => {
      await deleteAdminApi(adminPage, server).deleteDomainQuota(server.domain);
    });

    test.afterEach(async ({adminPage, server}) => {
      await deleteAdminApi(adminPage, server).deleteDomainQuota(server.domain);
    });

    test('ATC02-02-10. Details: Set Max mailbox quota for the Mails in GB. @AdminTests', async ({adminPage}) => {
      test.fail(true, 'No Mailbox Quota in Details list in Domain side menu');
      const menu = domainsSideMenu(adminPage);
      // The Details entries come with one render: once General Settings shows, Mailbox Quota would show too.
      await expect(menu.generalSettingsItem, 'The Details list should be shown').toBeVisible();
      // Known failure: the entry is missing, so fail at once instead of waiting 20 s for it.
      await expect(menu.mailboxQuotaItem, 'Mailbox Quota should be in the Details list').toBeVisible({
        timeout: KnownIssueTimeout,
      });
      await menu.mailboxQuotaItem.click();
      const quota = domainsDetailsMailboxQuota(adminPage);
      await quota.maxMailboxQuotaForTheMailsGbInput.fill(GBNumber);
      await quota.saveButton.click();
      await waitForNotificationHidden(adminPage);
      // The saved value, as the console loads it again, not the one still typed in the field.
      await adminPage.reload();
      await menu.mailboxQuotaItem.click();
      await expect(quota.maxMailboxQuotaForTheMailsGbInput, 'The saved quota should be shown').toHaveValue(GBNumber);
    });
  });

  test('ATC02-02-11. Verify "Authentication" header title should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).authenticationItem.click();
    await expect(domainsAuth(adminPage).title, 'Header title should be visible').toBeVisible();
  });

  test('ATC02-02-12. Verify "Auth Method" dropdown list should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).authenticationItem.click();
    const auth = domainsAuth(adminPage);
    await auth.authMethodDropdown.click();
    await expect(auth.dropdownContainer, 'Dropdown list should be visible').toBeVisible();
  });

  test('ATC02-02-13. Verify toggles are enabled by default @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).authenticationItem.click();
    await domainsAuth(adminPage).checkDefaultToggleStates();
  });

  test('ATC02-02-14. Verify "LOGIN AND VERIFY" button should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).authenticationItem.click();
    await expect(domainsAuth(adminPage).loginAndVerifyButton, '"LOGIN AND VERIFY" button should be visible').toBeVisible();
  });

  test('ATC02-02-15. Verify inputs should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).authenticationItem.click();
    await domainsAuth(adminPage).checkInputsVisibility();
  });

  test('ATC02-02-16. Verify SAML action buttons should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).samlItem.click();
    const saml = domainsDetailsSaml(adminPage);
    await expect(saml.importButton, 'IMPORT button should be visible').toBeVisible();
    await expect(saml.generateSpCertificateButton, 'GENERATE SP CERTIFICATE button should be visible').toBeVisible();
    await expect(saml.exportConfigurationButton, 'EXPORT CONFIGURATION button should be visible').toBeVisible();
    await expect(saml.deleteConfigurationButton, 'DELETE CONFIGURATION button should be visible').toBeVisible();
  });

  test('ATC02-02-17. Verify SAML inputs should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).samlItem.click();
    await domainsDetailsSaml(adminPage).checkInputsVisibility();
  });

  test('ATC02-02-18. Verify SAML attribute buttons should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).samlItem.click();
    const saml = domainsDetailsSaml(adminPage);
    await expect(saml.addButton, 'ADD button should be visible').toBeVisible();
    await expect(saml.updateButton, 'UPDATE button should be visible').toBeVisible();
    await expect(saml.removeButton, 'REMOVE button should be visible').toBeVisible();
  });

  test('ATC02-02-19. Verify "Allow Unsecure" toggle state by default @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).samlItem.click();
    await domainsDetailsSaml(adminPage).checkDefaultToggleStates();
  });

  test('ATC02-02-20. Verify SAML table should be visible @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).samlItem.click();
    await expect(domainsDetailsSaml(adminPage).samlTable, 'SAML table should be visible').toBeVisible();
  });

  test('ATC02-02-21. Verify "Virtual Hosts" and "Certificate" header titles should be visible @AdminTests @shallow', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    const vhosts = domainsVirtualHostsAndCertificates(adminPage);
    await expect(vhosts.virtualHosts, 'Virtual Hosts header title should be visible').toBeVisible();
    await expect(vhosts.certificate, 'Certificate header title should be visible').toBeVisible();
  });

  test('ATC02-02-22. Verify Virtual Hosts input should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    await expect(
      domainsVirtualHostsAndCertificates(adminPage).virtualHostNameInput,
      'Virtual Host Name input should be visible',
    ).toBeVisible();
  });

  test('ATC02-02-23. Verify Certificate action buttons should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    const vhosts = domainsVirtualHostsAndCertificates(adminPage);
    await expect(vhosts.addVirtualHostButton, 'ADD button should be visible').toBeVisible();
    await expect(vhosts.uploadCertificateButton, 'UPLOAD CERTIFICATE button should be visible').toBeVisible();
    await expect(vhosts.generateCertificateButton, 'GENERATE CERTIFICATE button should be visible').toBeVisible();
    await expect(vhosts.downloadCertificateButton, 'DOWNLOAD button should be visible').toBeVisible();
    await expect(vhosts.removeCertificateButton, 'REMOVE button should be visible').toBeVisible();
  });

  test('ATC02-02-24. Verify Certificate read-only labels should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    await domainsVirtualHostsAndCertificates(adminPage).checkCertificateLabelsVisible();
  });

  test('ATC02-02-25. Verify Virtual Hosts table header title should be visible @AdminTests @shallow', async ({adminPage}) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    await expect(
      domainsVirtualHostsAndCertificates(adminPage).virtualHostNameHeader,
      'Virtual Host Name table header should be visible',
    ).toBeVisible();
  });

  test('ATC02-02-26. Add a Virtual Host. New Virtual Host should be visible in the list @AdminTests', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    const vhosts = domainsVirtualHostsAndCertificates(adminPage);
    await vhosts.virtualHostNameInput.fill(virtualHostName);
    await vhosts.addVirtualHostButton.click();
    await expect(
      vhosts.virtualHostListItem(virtualHostName),
      'New Virtual Host should be visible in the list',
    ).toBeVisible();
  });

  test('ATC02-02-27. Add a Virtual Host. Virtual Host Name input should be cleared after adding @AdminTests', async ({
    adminPage,
  }) => {
    await domainsSideMenu(adminPage).virtualHostsAndCertificateItem.click();
    const vhosts = domainsVirtualHostsAndCertificates(adminPage);
    await vhosts.virtualHostNameInput.fill(virtualHostName);
    await vhosts.addVirtualHostButton.click();
    await expect(vhosts.virtualHostNameInput, 'Virtual Host Name input should be cleared after adding').toHaveValue('');
  });
});
