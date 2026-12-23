import {type Page} from '@playwright/test';

// The account editor: a region named by the account, opened in the domains content panel
// (apps/admin-ui-domains/src/views/edit-account/edit-account.tsx).
export function domainsAdministratorsModal(page: Page, account: string) {
  const mainContainer = page.getByRole('region', {name: account, exact: true});
  const tab = (name: string) => mainContainer.getByRole('tab', {name, exact: true});

  const generalTab = tab('GENERAL');
  const profileTab = tab('PROFILE');
  const configurationTab = tab('CONFIGURATION');
  const userPreferencesTab = tab('USER PREFERENCES');
  const securityTab = tab('SECURITY');
  const administrationTab = tab('ADMINISTRATION');
  const delegatesTab = tab('DELEGATES');

  const closeButton = mainContainer.getByRole('button', {name: 'Close', exact: true});

  return {
    mainContainer,
    generalTab,
    profileTab,
    configurationTab,
    userPreferencesTab,
    securityTab,
    administrationTab,
    delegatesTab,
    closeButton,
  };
}
