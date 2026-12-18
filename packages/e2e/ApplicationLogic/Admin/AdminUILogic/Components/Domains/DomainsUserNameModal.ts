import {type Page} from '@playwright/test';

// The account panel is a dialog named by the account; callers don't always know which account
// opened it, so it is the dialog holding the account tabs.
export function accountDialog(page: Page) {
  return page.getByRole('dialog').filter({has: page.getByRole('tablist')});
}

export function domainsUserNameModal(page: Page) {
  const dialog = accountDialog(page);
  const tab = (name: string) => dialog.getByRole('tab', {name, exact: true});

  const generalTab = tab('GENERAL');
  const profileTab = tab('PROFILE');
  const configurationTab = tab('CONFIGURATION');
  const userPreferencesTab = tab('USER PREFERENCES');
  const administrationTab = tab('ADMINISTRATION');
  const delegatesTab = tab('DELEGATES');

  const deleteButton = dialog.getByRole('button', {name: 'Delete', exact: true});
  // Formerly "VIEW MAIL". Shown only when the logged-in admin has the adminLoginAs right
  // (admin console account-header-actions.tsx).
  const loginAsUserButton = dialog.getByRole('button', {name: 'LOGIN AS USER', exact: true});

  const saveButton = dialog.getByRole('button', {name: 'Save', exact: true});
  const closeModalButton = dialog.getByRole('button', {name: 'Close', exact: true});

  return {
    generalTab,
    profileTab,
    configurationTab,
    userPreferencesTab,
    administrationTab,
    delegatesTab,
    deleteButton,
    loginAsUserButton,
    saveButton,
    closeModalButton,
  };
}
