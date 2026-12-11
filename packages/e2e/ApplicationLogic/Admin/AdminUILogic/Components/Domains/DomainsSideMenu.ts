import {type Page, expect} from '@playwright/test';

export function domainsSideMenu(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  // The Global entries pick the first match on the page, so they are right only once the Global
  // section is shown: call domainsList(page).waitUntilOpen() after opening the Domains tab.
  const globalHeader = page.locator('ds-text[size="small"]:text-is("Global")');
  const settingsItem = page.getByRole('button', {name: 'Settings', exact: true});
  const administratorsItem = page.locator('[class*="listItem"]:has-text("Administrators")');
  const globalWhitelabelSettingItem = page.locator('[class*="listItem"]:has-text("White-label Settings")').nth(0);
  const domainsItem = page.locator('[class*="listItem"]:has-text("Domains")');
  const twoFactorAuthenticationItem = page.locator('[class*="listItem"]:has-text("2-Factor-Authentication")').nth(0);
  const quarantineItem = page.locator('[class*="listItem"]:has-text("Quarantine")');
  const globalActiveSyncItem = page.locator('[class*="listItem"]:has-text("ActiveSync")').nth(0);
  const servicesItem = page.locator('[class*="listItem"]:has-text("Services")');
  const detailsHeader = page.locator('ds-text:text-is("Details")');
  const generalSettingsItem = page.locator('[class*="listItem"]:has-text("General Settings")');
  const authenticationItem = page.locator('[class*="listItem"]:has-text("Authentication")').nth(1);
  const virtualHostsAndCertificateItem = page.locator('[class*="listItem"]:has-text("Virtual Hosts & Certificate")');
  const mailboxQuotaItem = page.locator('[class*="listItem"]:has-text("Mailbox Quota")');
  const detailsWhitelabelSettingItem = page.locator('[class*="listItem"]:has-text("White-label Settings")').nth(1);
  const globalAddressListItem = page.locator('[class*="listItem"]:has-text("Global Address List")');
  const samlItem = page.locator('[class*="listItem"]:has-text("SAML")');
  const manageHeader = page.locator('ds-text:text-is("Manage")');
  const accountsItem = page.locator('[class*="listItem"]:has-text("Accounts")');
  const delegatedDomainAdminsItem = page.locator('[class*="listItem"]:has-text("Delegated Domain Admins")');
  const distributionListsItem = page.locator('[class*="listItem"]:has-text("Distribution Lists")');
  const resourcesItem = page.locator('[class*="listItem"]:has-text("Resources")');
  const restoreAccountItem = page.locator('[class*="listItem"]:has-text("Restore Account")');

  const domainInDropdown = dropdownContainer.getByRole('option');

  const typeTheExactDomainNameInput = page.getByRole('combobox', {name: /^(Type the exact domain name|Start typing the domain|I want to see this domain)$/});

  const showDomainsButton = page.getByRole('button', {name: 'Toggle suggestions'});
  const createNewDomainButton = page.locator('"Create New Domain"');
  const createButton = page.locator('"Create"');

  // Right after the Domains page opens, the field can re-render while it loads and lose what was
  // typed, so no suggestion ever shows. Type and pick again until the pick succeeds.
  async function selectDomain(domain: string) {
    await expect(async () => {
      await typeTheExactDomainNameInput.fill(domain);
      await dropdownContainer.getByRole('option', {name: domain, exact: true}).click({timeout: 5_000});
    }, `Domain ${domain} should be selected`).toPass({timeout: 30_000});
  }

  return {
    globalHeader,
    settingsItem,
    administratorsItem,
    globalWhitelabelSettingItem,
    domainsItem,
    twoFactorAuthenticationItem,
    quarantineItem,
    globalActiveSyncItem,
    servicesItem,
    detailsHeader,
    generalSettingsItem,
    authenticationItem,
    virtualHostsAndCertificateItem,
    mailboxQuotaItem,
    detailsWhitelabelSettingItem,
    globalAddressListItem,
    samlItem,
    manageHeader,
    accountsItem,
    delegatedDomainAdminsItem,
    distributionListsItem,
    resourcesItem,
    restoreAccountItem,
    domainInDropdown,
    typeTheExactDomainNameInput,
    showDomainsButton,
    createNewDomainButton,
    createButton,
    selectDomain,
  };
}
