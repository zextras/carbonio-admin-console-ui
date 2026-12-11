import { test, BaseTest } from "../../BaseTest";
import { Browser, expect } from "@playwright/test";
import { PageManager } from "../../../ApplicationLogic/Application/ApplicationUILogic/Pages/PageManager";
import { AdminPageManager } from "../../../ApplicationLogic/Admin/AdminUILogic/Pages/AdminPageManager";

test.describe("Admin. Domains Details tests. @AdminTests", async () => {
  let text: string;
  let virtualHostName: string;
  const GBNumber = "10";

  test.beforeEach(async ({ adminPageManager }, testInfo) => {
    BaseTest.setAdminSuite.domains();
    text = BaseTest.getUniquePrefix(testInfo) + " Autotest Text";
    virtualHostName = "vh" + BaseTest.getUniquePrefix(testInfo) + "." + BaseTest.domain;
    await adminPageManager.adminSideMenu.OpenMenuTab(adminPageManager.adminSideMenu.SideMenuTabs.Domains);
    await adminPageManager.domainsSideMenu.SelectDomain(BaseTest.domain);
  });

  test.afterEach(async ({ adminPage }) => {
    await adminPage.close();
  });

  // These tests change the theme of the test domain and check it in the end-user app.
  // DomainsGlobalTests changes the same theme, so both groups share the lock.
  test.describe("White-label theme", { lock: "white-label" }, () => {
    test.beforeEach(async ({ adminApiManager }) => {
      await adminApiManager.resetAPI.ResetDomainTheme();
    });

    test.afterEach(async ({ adminApiManager }) => {
      await adminApiManager.resetAPI.ResetDomainTheme();
    });

    test("ATC02-02-01. Details: Enable a domain dark mode. Dark mode should be visible. @AdminTests", async ({ adminPageManager, page }) => {
      BaseTest.doubleTimeout();
      test.fail(true, "Issue #91");
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.DarkModeEnabled);
      await // page.waitForLoadState('networkidle');
      await page.reload();
      await expect(page.locator("[data-darkreader-mode]"), "Dark mode should be visible").toBeVisible();
      await page.close();
    });

    test("ATC02-02-02. Details: Disable a domain dark mode. Dark mode should not be visible. @AdminTests", async ({ adminPageManager, page }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.DarkModeDisabled);
      await page.reload();
      await expect(page.locator("[data-darkreader-mode]"), "Dark mode should not be visible").not.toBeVisible();
      await page.close();
    });

    test("ATC02-02-03. Details: Add browser tab title for end-user. New title should be visible on web browser tab. @AdminTests", async ({ adminPageManager, page, pageManager }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.Title, text);
      await page.reload();
      await page.waitForLoadState("domcontentloaded");
      await pageManager.headerMenu.Logos.MainLogo.waitFor({ timeout: 20000 });
      await expect(page).toHaveTitle(text);
      await page.close();
    });

    test("ATC02-02-04. Details: Add copyright information text for end-user. New text should be visible at the bottom of login form. @AdminTests", async ({ adminPageManager, page, browser }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.CopyrightsInformation, text);
      await page.waitForLoadState("domcontentloaded");
      const pageManager = await OpenEndUserLoginPage({ browser });
      await expect(pageManager.loginPage.Containers.FormContainer.locator(`"${text}"`), "New logo should be visible").toBeVisible();
      await pageManager.page.close();
    });

    test("ATC02-02-05. Details: Add light mode logo for end-user Login Page. New logo should be visible. @AdminTests", async ({ adminPageManager, page, browser }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.LightLoginLogo, BaseTest.filePath.AdminLogo);
      await page.waitForLoadState("domcontentloaded");
      const pageManager = await OpenEndUserLoginPage({ browser });
      await expect(pageManager.loginPage.Containers.FormContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`), "New logo should be visible").toBeVisible();
      await pageManager.page.close();
    });

    test("ATC02-02-06. Details: Add light mode logo for end-user WebApp. New logo should be visible. @AdminTests", async ({ adminPageManager, page, pageManager }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.LightWebAppLogo, BaseTest.filePath.AdminLogo);
      await page.reload();
      await expect(pageManager.headerMenu.Containers.MainContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`), "New logo should be visible").toBeAttached();
      await page.close();
    });

    test("ATC02-02-08. Details: Add dark mode logo for end-user WebApp. New logo should be visible. @AdminTests", async ({ adminPageManager, page, pageManager }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.DarkWebAppLogo, BaseTest.filePath.AdminLogo);
      await page.reload();
      await expect(pageManager.headerMenu.Containers.MainContainer.locator(`[src="${BaseTest.filePath.AdminLogo}"]`), "New logo should be visible").toBeAttached();
      await page.close();
    });

    test("ATC02-02-09. Details: Add light mode background for end-user Login Page. New background should be visible. @AdminTests", async ({ adminPageManager, page, browser }) => {
      BaseTest.doubleTimeout();
      await SetDomainTheme({ adminPageManager }, adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.LightLoginBackground, BaseTest.filePath.AdminBackground);
      await page.waitForLoadState("domcontentloaded");
      const pageManager = await OpenEndUserLoginPage({ browser });
      await expect(pageManager.loginPage.Containers.MainContainer, "New background should be visible").toHaveCSS("background-image", `url(\"${BaseTest.filePath.AdminBackground}\")`);
      await pageManager.page.close();
    });
  });

  test("ATC02-02-10. Details: Set Max mailbox quota for the Mails in GB. @AdminTests", async ({ adminPageManager }) => {
    test.fail(true, "No Mailbox Quota in Details list in Domain side menu");
    // Known failure: the entry is missing, so fail in 5 s instead of waiting 20 s for the click.
    await expect(adminPageManager.domainsSideMenu.List.Details.MailboxQuota, 'Mailbox Quota should be in the Details list').toBeVisible({timeout: 5_000});
    await adminPageManager.domainsSideMenu.List.Details.MailboxQuota.click();
    await adminPageManager.domainsDetailsMailboxQuota.Textboxes.MaxMailboxQuotaForTheMailsGB.fill(GBNumber);
    await adminPageManager.domainsDetailsMailboxQuota.Buttons.Save.click();
    await adminPageManager.baseAdminPage.WaitForNotificationHiding();
    await expect(adminPageManager.domainsDetailsMailboxQuota.Textboxes.MaxMailboxQuotaForTheMailsGB).toHaveValue(new RegExp(`^${GBNumber}`));
  });

  test('ATC02-02-11. Verify "Authentication" header title should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.Authentication.click();
    await expect(adminPageManager.domainsAuth.Elements.Title, "Header title should be visible").toBeVisible();
  });

  test('ATC02-02-12. Verify "Auth Method" dropdown list should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.Authentication.click();
    await adminPageManager.domainsAuth.Dropdowns.AuthMethod.click();
    await expect(adminPageManager.domainsAuth.Containers.DropdownContainer, "Dropdown list should be visible").toBeVisible();
  });

  test("ATC02-02-13. Verify toggles are enabled by default", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.Authentication.click();
    await adminPageManager.domainsAuth.checkDefaultToggleStates();
  });

  test('ATC02-02-14. Verify "LOGIN AND VERIFY" button should be visible', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.Authentication.click();
    await expect(adminPageManager.domainsAuth.Buttons.LoginAndVerify, '"LOGIN AND VERIFY" button should be visible').toBeVisible();
  });

  test("ATC02-02-15. Verify inputs should be visible", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.Authentication.click();
    await adminPageManager.domainsAuth.checkInputsVisibility();
  });

  test("ATC02-02-16. Verify SAML action buttons should be visible", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.SAML.click();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.Import, "IMPORT button should be visible").toBeVisible();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.GenerateSpCertificate, "GENERATE SP CERTIFICATE button should be visible").toBeVisible();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.ExportConfiguration, "EXPORT CONFIGURATION button should be visible").toBeVisible();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.DeleteConfiguration, "DELETE CONFIGURATION button should be visible").toBeVisible();
  });

  test("ATC02-02-17. Verify SAML inputs should be visible", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.SAML.click();
    await adminPageManager.domainsDetailsSAML.checkInputsVisibility();
  });

  test("ATC02-02-18. Verify SAML attribute buttons should be visible", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.SAML.click();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.Add, "ADD button should be visible").toBeVisible();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.Update, "UPDATE button should be visible").toBeVisible();
    await expect(adminPageManager.domainsDetailsSAML.Buttons.Remove, "REMOVE button should be visible").toBeVisible();
  });

  test('ATC02-02-19. Verify "Allow Unsecure" toggle state by default', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.SAML.click();
    await adminPageManager.domainsDetailsSAML.checkDefaultToggleStates();
  });

  test("ATC02-02-20. Verify SAML table should be visible", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.SAML.click();
    await expect(adminPageManager.domainsDetailsSAML.Tables.SamlTable, "SAML table should be visible").toBeVisible();
  });

  test('ATC02-02-21. Verify "Virtual Hosts" and "Certificate" header titles should be visible @AdminTests', async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Titles.VirtualHosts, "Virtual Hosts header title should be visible").toBeVisible();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Titles.Certificate, "Certificate header title should be visible").toBeVisible();
  });

  test("ATC02-02-22. Verify Virtual Hosts input should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Inputs.VirtualHostName, "Virtual Host Name input should be visible").toBeVisible();
  });

  test("ATC02-02-23. Verify Certificate action buttons should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Buttons.AddVirtualHost, "ADD button should be visible").toBeVisible();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Buttons.UploadCertificate, "UPLOAD CERTIFICATE button should be visible").toBeVisible();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Buttons.GenerateCertificate, "GENERATE CERTIFICATE button should be visible").toBeVisible();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Buttons.DownloadCertificate, "DOWNLOAD button should be visible").toBeVisible();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Buttons.RemoveCertificate, "REMOVE button should be visible").toBeVisible();
  });

  test("ATC02-02-24. Verify Certificate read-only labels should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await adminPageManager.domainsVirtualHostsAndCertificates.checkCertificateLabelsVisible();
  });

  test("ATC02-02-25. Verify Virtual Hosts table header title should be visible @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Elements.VirtualHostNameHeader, "Virtual Host Name table header should be visible").toBeVisible();
  });

  test("ATC02-02-26. Add a Virtual Host. New Virtual Host should be visible in the list @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await adminPageManager.domainsVirtualHostsAndCertificates.Inputs.VirtualHostName.fill(virtualHostName);
    await adminPageManager.domainsVirtualHostsAndCertificates.Buttons.AddVirtualHost.click();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Elements.VirtualHostListItem(virtualHostName), "New Virtual Host should be visible in the list").toBeVisible();
  });

  test("ATC02-02-27. Add a Virtual Host. Virtual Host Name input should be cleared after adding @AdminTests", async ({ adminPageManager }) => {
    await adminPageManager.domainsSideMenu.List.Details.VirtualHostsAndCertificate.click();
    await adminPageManager.domainsVirtualHostsAndCertificates.Inputs.VirtualHostName.fill(virtualHostName);
    await adminPageManager.domainsVirtualHostsAndCertificates.Buttons.AddVirtualHost.click();
    await expect(adminPageManager.domainsVirtualHostsAndCertificates.Inputs.VirtualHostName, "Virtual Host Name input should be cleared after adding").toHaveValue("");
  });

  async function SetDomainTheme({ adminPageManager }: { adminPageManager: AdminPageManager }, themeOption: (value?: string) => Promise<void>, value?: string) {
    await adminPageManager.domainsSideMenu.List.Details.WhitelabelSetting.click();
    await adminPageManager.domainsDetailsWhitelabelSettings.Tabs.EndUser.click();
    if (themeOption === adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.DarkWebAppLogo || themeOption === adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.DarkLoginLogo || themeOption === adminPageManager.domainsDetailsWhitelabelSettings.SetThemeOption.DarkLoginBackground) {
      await adminPageManager.domainsDetailsWhitelabelSettings.Dropdowns.DarkMode.click();
      await adminPageManager.domainsDetailsWhitelabelSettings.DarkModeOptions.Enabled.click();
    }
    await themeOption(value);
  }

  async function OpenEndUserLoginPage({ browser }: { browser: Browser }) {
    const page = await browser.newPage();
    await page.goto("/");
    return new PageManager(page);
  }
});
