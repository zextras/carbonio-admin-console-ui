import {type Locator, type Page, expect} from '@playwright/test';

export function domainsSideMenu(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  // The side menu has three sections, each a header button and a group of entries named like the header
  // (carbonio-admin-console-ui packages/ui-components/src/components/custom/list-items.tsx); "White-label Settings",
  // "ActiveSync" and "2-Factor-Authentication" exist in more than one section.
  const globalGroup = page.getByRole('group', {name: 'Global', exact: true});
  const detailsGroup = page.getByRole('group', {name: 'Details', exact: true});
  const manageGroup = page.getByRole('group', {name: 'Manage', exact: true});
  const entry = (group: Locator, name: string) => group.getByRole('button', {name, exact: true});

  const globalHeader = page.getByRole('button', {name: 'Global', exact: true});
  const settingsItem = entry(globalGroup, 'Settings');
  const administratorsItem = entry(globalGroup, 'Administrators');
  const globalWhitelabelSettingItem = entry(globalGroup, 'White-label Settings');
  const domainsItem = entry(globalGroup, 'Domains');
  const twoFactorAuthenticationItem = entry(globalGroup, '2-Factor-Authentication');
  const quarantineItem = entry(globalGroup, 'Quarantine');
  const globalActiveSyncItem = entry(globalGroup, 'ActiveSync');
  const servicesItem = entry(globalGroup, 'Services');
  const detailsHeader = page.getByRole('button', {name: 'Details', exact: true});
  const generalSettingsItem = entry(detailsGroup, 'General Settings');
  const authenticationItem = entry(detailsGroup, 'Authentication');
  const virtualHostsAndCertificateItem = entry(detailsGroup, 'Virtual Hosts & Certificates');
  const mailboxQuotaItem = entry(detailsGroup, 'Mailbox Quota');
  const detailsWhitelabelSettingItem = entry(detailsGroup, 'White-label Settings');
  const globalAddressListItem = entry(detailsGroup, 'Global Address List');
  const samlItem = entry(detailsGroup, 'SAML');
  const manageHeader = page.getByRole('button', {name: 'Manage', exact: true});
  const accountsItem = entry(manageGroup, 'Accounts');
  const delegatedDomainAdminsItem = entry(manageGroup, 'Delegated Domain Admins');
  const distributionListsItem = entry(manageGroup, 'Distribution Lists');
  const resourcesItem = entry(manageGroup, 'Resources');
  const restoreAccountItem = entry(manageGroup, 'Restore Account');

  const domainOption = (domain: string) => dropdownContainer.getByRole('option', {name: domain, exact: true});

  const typeTheExactDomainNameInput = page.getByRole('combobox', {name: /^(Type the exact domain name|Start typing the domain|I want to see this domain)$/});

  const showDomainsButton = page.getByRole('button', {name: 'Toggle suggestions', exact: true});
  // The header's Create menu (carbonio-admin-console-ui apps/admin-ui-bootstrap/src/shell/creation-button.tsx).
  const createButton = page.getByRole('banner').getByRole('button', {name: 'Create', exact: true});
  const createNewDomainButton = page.getByRole('menuitem', {name: 'Create New Domain', exact: true});

  // Right after the Domains page opens, the field can re-render while it loads and lose what was
  // typed, so no suggestion ever shows. Type and pick again until the pick succeeds.
  async function selectDomain(domain: string) {
    await expect(async () => {
      await typeTheExactDomainNameInput.fill(domain);
      await domainOption(domain).click({timeout: 5_000});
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
    domainOption,
    typeTheExactDomainNameInput,
    showDomainsButton,
    createNewDomainButton,
    createButton,
    selectDomain,
  };
}
