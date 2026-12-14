import {type Page} from '@playwright/test';

// The account edit view: a dialog named by the account (carbonio-admin-console-ui
// apps/admin-ui-domains/src/views/manage/accounts/manage-accounts.tsx, ModalOverlay label).
export function domainsAdministratorsModal(page: Page, account: string) {
  const mainContainer = page.getByRole('dialog', {name: account, exact: true});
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
