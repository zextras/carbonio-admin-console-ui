import {type Locator, type Page} from '@playwright/test';

export function adminSideMenu(page: Page) {
  const mainContainer = page.locator('[role="menu"]');

  const dashboardTab = mainContainer.locator('[data-testid$="HomeOutline"]');
  const domainsTab = mainContainer.locator('[data-testid$="AtOutline"]');
  const storageTab = mainContainer.locator('[data-testid$="HardDriveOutline"]');
  const classOfServiceTab = mainContainer.locator('[icon="SettingsModOutline"]').first();
  const mailTransferAgentTab = mainContainer.locator('[data-testid*="MailFolderOutline"]');
  const subscriptionTab = mainContainer.locator('[data-testid$="AwardOutline"]');
  const privacyTab = mainContainer.locator('[data-testid$="ShieldOutline"]');
  const notificationsTab = mainContainer.locator('[data-testid$="BellOutline"]');
  const backupTab = mainContainer.locator('[data-testid*="icon: BackupOutline"]');
  const legalHoldTab = mainContainer.locator('[data-testid="icon: LockOutline"]');
  const operationsTab = mainContainer.locator('[icon="ListOutline"]');

  const domainsLabel = mainContainer.locator('[class*="primaryBarRow"] ds-text:has-text("Domains")');

  async function openMenuTab(tab: Locator) {
    await tab.click();
    await page.mouse.click(0, 0); //to close info popup shown when playwright clicks on side menu button
  }

  return {
    dashboardTab,
    domainsTab,
    storageTab,
    classOfServiceTab,
    mailTransferAgentTab,
    subscriptionTab,
    privacyTab,
    notificationsTab,
    backupTab,
    legalHoldTab,
    operationsTab,
    domainsLabel,
    openMenuTab,
  };
}
