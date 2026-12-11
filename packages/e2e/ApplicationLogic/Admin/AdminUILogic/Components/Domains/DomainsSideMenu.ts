import {expect, Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsSideMenu extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('_react=[path="/manage/domains"]'),
    DropdownContainer: this.page.getByRole('listbox'),
  };

  List = {
    // The Global entries pick the first match on the page, so they are right only once the Global
    // section is shown: call domainsList.WaitUntilOpen() after opening the Domains tab.
    Global: {
      Header: this.page.locator('ds-text[size="small"]:text-is("Global")'),
      Settings: this.page.getByRole('button', {name: 'Settings', exact: true}),
      Theme: this.Containers.MainContainer.locator('_react=[key="global/theme"]'),
      Administrators: this.page.locator('[class*="listItem"]:has-text("Administrators")'),
      WhitelabelSetting: this.page.locator('[class*="listItem"]:has-text("White-label Settings")').nth(0),
      Domains: this.page.locator('[class*="listItem"]:has-text("Domains")'),
      TwoFactorAuthentication: this.page.locator('[class*="listItem"]:has-text("2-Factor-Authentication")').nth(0),
      Quarantine: this.page.locator('[class*="listItem"]:has-text("Quarantine")'),
      ActiveSync: this.page.locator('[class*="listItem"]:has-text("ActiveSync")').nth(0),
      Services: this.page.locator('[class*="listItem"]:has-text("Services")'),
    },
    Details: {
      Header: this.page.locator('ds-text:text-is("Details")'),
      GeneralSettings: this.page.locator('[class*="listItem"]:has-text("General Settings")'),
      GAL: this.page.locator('[class*="listItem"]:has-text("Global Address List")'),
      Authentication: this.page.locator('[class*="listItem"]:has-text("Authentication")').nth(1),
      VirtualHostsAndCertificate: this.page.locator('[class*="listItem"]:has-text("Virtual Hosts & Certificate")'),
      MailboxQuota: this.page.locator('[class*="listItem"]:has-text("Mailbox Quota")'),
      Theme: this.Containers.MainContainer.locator('_react=[key="theme"]'),
      WhitelabelSetting: this.page.locator('[class*="listItem"]:has-text("White-label Settings")').nth(1),
      GlobalAddressList: this.page.locator('[class*="listItem"]:has-text("Global Address List")'),
      SAML: this.page.locator('[class*="listItem"]:has-text("SAML")'),
    },
    Manage: {
      Header: this.page.locator('ds-text:text-is("Manage")'),
      Accounts: this.page.locator('[class*="listItem"]:has-text("Accounts")'),
      DelegatedDomainAdmins: this.page.locator('[class*="listItem"]:has-text("Delegated Domain Admins")'),
      DistributionLists: this.page.locator('[class*="listItem"]:has-text("Distribution Lists")'),
      Resources: this.page.locator('[class*="listItem"]:has-text("Resources")'),
      ActiveSync: this.page.locator('[class*="listItem"]:has-text("ActiveSync")'),
      RestoreAccount: this.page.locator('[class*="listItem"]:has-text("Restore Account")'),
    },
  };

  Elements = {
    DomainInDropdown: this.Containers.DropdownContainer.getByRole('option'),
    SearchInput: this.Containers.MainContainer.locator(`"I'm looking for this account…"`),
  };

  Textboxes = {
    TypeTheExactDomainName: this.page.getByRole('combobox', {name: /^(Type the exact domain name|Start typing the domain|I want to see this domain)$/}),
  };

  Buttons = {
    ShowDomains: this.page.getByRole('button', {name: 'Toggle suggestions'}),
    CreateNewDomainButton: this.page.locator('"Create New Domain"'),
    CreateButton: this.page.locator('"Create"'),
  };

  // Right after the Domains page opens, the field can re-render while it loads and lose what was
  // typed, so no suggestion ever shows. Type and pick again until the pick succeeds.
  async SelectDomain(domain: string) {
    await expect(async () => {
      await this.Textboxes.TypeTheExactDomainName.fill(domain);
      await this.Containers.DropdownContainer.getByRole('option', {name: domain, exact: true}).click({timeout: 5_000});
    }, `Domain ${domain} should be selected`).toPass({timeout: 30_000});
  };
};
