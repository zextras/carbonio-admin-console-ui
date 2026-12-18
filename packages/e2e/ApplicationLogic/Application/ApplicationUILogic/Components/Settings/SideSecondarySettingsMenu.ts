import type {Locator, Page} from '@playwright/test';
import {appLocators} from '../../Pages/BaseApplicationPage';

export function sideSecondarySettingsMenu(page: Page) {
  // No accessible name in shell: the settings menu has no name; its entries are plain text.
  const mainContainer = page.locator(appLocators.sideSecondaryBarLocator);
  // No accessible name in shell: the quota section has no region role or name.
  const userQuotaSection = page.locator('#user_quota');

  const generalSettingsTab = mainContainer.getByText('General Settings', {exact: true});
  const storageTab = mainContainer.getByText('Storage', {exact: true});

  const userQuota = mainContainer.getByText("User's quota", {exact: true});

  // No accessible name in shell: the accordion chevrons are icon-only buttons with no name.
  const generalSettingsChevronDown = mainContainer
      .locator('[data-testid="accordion-item"]:has([data-component="Text"]:text-is("General Settings"))')
      .locator(appLocators.chevronDown);
  const mailsChevronDown = mainContainer
      .locator('[data-testid="accordion-item"]:has([data-component="Text"]:text-is("Mails"))')
      .locator(appLocators.chevronDown);

  async function openSecondaryMenuTab(tab: Locator) {
    await tab.click();
  }

  return {
    userQuotaSection,
    generalSettingsTab,
    storageTab,
    userQuota,
    generalSettingsChevronDown,
    mailsChevronDown,
    openSecondaryMenuTab,
  };
}
