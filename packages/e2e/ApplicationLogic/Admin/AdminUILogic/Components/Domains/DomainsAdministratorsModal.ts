import {type Page} from '@playwright/test';

export function domainsAdministratorsModal(page: Page) {
  const mainContainer = page.locator('[class*="overlayContainer"]');

  const generalTab = mainContainer.locator('"GENERAL"');
  const profileTab = mainContainer.locator('"PROFILE"');
  const configurationTab = mainContainer.locator('"CONFIGURATION"');
  const userPreferencesTab = mainContainer.locator('"USER PREFERENCES"');
  const securityTab = mainContainer.locator('"SECURITY"');
  const administrationTab = mainContainer.locator('"ADMINISTRATION"');
  const delegatesTab = mainContainer.locator('"DELEGATES"');

  const closeButton = mainContainer.locator('[data-testid*="CloseOutline"]');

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
