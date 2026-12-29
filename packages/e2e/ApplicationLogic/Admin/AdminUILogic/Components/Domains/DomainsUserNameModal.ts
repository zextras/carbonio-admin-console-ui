import {type Page} from '@playwright/test';

// The account editor opens in the domains content panel as a region named by the account; callers
// don't always know which account opened it, so it is the region holding the account tabs.
export function accountEditor(page: Page) {
  return page.getByRole('region').filter({has: page.getByRole('tablist')});
}

export function domainsUserNameModal(page: Page) {
  const editor = accountEditor(page);
  const tab = (name: string) => editor.getByRole('tab', {name, exact: true});

  const generalTab = tab('GENERAL');
  const profileTab = tab('PROFILE');
  const configurationTab = tab('CONFIGURATION');
  const userPreferencesTab = tab('USER PREFERENCES');
  const securityTab = tab('SECURITY');
  const administrationTab = tab('ADMINISTRATION');
  const delegatesTab = tab('DELEGATES');

  const deleteButton = editor.getByRole('button', {name: 'Delete', exact: true});
  // Formerly "VIEW MAIL". Shown only when the logged-in admin has the adminLoginAs right
  // (admin console account-header-actions.tsx).
  const loginAsUserButton = editor.getByRole('button', {name: 'LOGIN AS USER', exact: true});

  const saveButton = editor.getByRole('button', {name: 'Save', exact: true});
  const backButton = editor.getByRole('button', {name: 'BACK', exact: true});

  return {
    generalTab,
    profileTab,
    configurationTab,
    userPreferencesTab,
    securityTab,
    administrationTab,
    delegatesTab,
    deleteButton,
    loginAsUserButton,
    saveButton,
    backButton,
  };
}
