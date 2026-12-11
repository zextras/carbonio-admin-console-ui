import {type Page} from '@playwright/test';

export function domainsUserNameModal(page: Page) {
  const mainContainer = page.locator('[class*="ModalOverlayContainer"], [class*="_subOverlayContainer"]');

  const generalTab = mainContainer.locator('"GENERAL"');
  const profileTab = mainContainer.locator('"PROFILE"');
  const configurationTab = mainContainer.locator('"CONFIGURATION"');
  const userPreferencesTab = mainContainer.locator('"USER PREFERENCES"');
  const administrationTab = mainContainer.locator('"ADMINISTRATION"');
  const delegatesTab = mainContainer.locator('"DELEGATES"');

  const deleteButton = mainContainer.locator('"Delete"');
  // Formerly "VIEW MAIL". Shown only when the logged-in admin has the adminLoginAs right
  // (admin console account-header-actions.tsx).
  const loginAsUserButton = page.getByRole('button', {name: 'LOGIN AS USER', exact: true});
  const saveButton = mainContainer.locator('"Save"');
  const closeModalButton = mainContainer.locator('[data-testid*="CloseOutline"]');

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
