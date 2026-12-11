import type {Locator, Page} from '@playwright/test';
import {appLocators} from '../../Pages/BaseApplicationPage';

export function sideSecondarySettingsMenu(page: Page) {
  const mainContainer = page.locator(appLocators.sideSecondaryBarLocator);
  const userQuotaSection = page.locator('#user_quota');

  const generalSettingsTab = mainContainer.locator('"General Settings"');
  const storageTab = mainContainer.locator('"Storage"');

  const userQuota = mainContainer.locator(`"User's quota"`);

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
