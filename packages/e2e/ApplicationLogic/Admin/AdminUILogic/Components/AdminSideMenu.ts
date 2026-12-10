import {Locator, Page} from '@playwright/test';
import {BaseAdminPage} from '../Pages/BaseAdminPage';

export class AdminSideMenu extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    MainContainer: this.page.locator('[role="menu"]'),
  };

  SideMenuTabs = {
    Dashboard: this.Containers.MainContainer.locator('[data-testid$="HomeOutline"]'),
    Domains: this.Containers.MainContainer.locator('[data-testid$="AtOutline"]'),
    Storage: this.Containers.MainContainer.locator('[data-testid$="HardDriveOutline"]'),
    MessageSquareOutline: this.Containers.MainContainer.locator('[data-testid*="MessageSquareOutline"]'),
    ClassOfService: this.Containers.MainContainer.locator('[icon="SettingsModOutline"]').first(),
    MailTransferAgent: this.Containers.MainContainer.locator('[data-testid*="MailFolderOutline"]'),
    Subscription: this.Containers.MainContainer.locator('[data-testid$="AwardOutline"]'),
    Privacy: this.Containers.MainContainer.locator('[data-testid$="ShieldOutline"]'),
    Notifications: this.Containers.MainContainer.locator('[data-testid$="BellOutline"]'),
    Backup: this.Containers.MainContainer.locator('[data-testid*="icon: BackupOutline"]'),
    LegalHold: this.Containers.MainContainer.locator('[data-testid="icon: LockOutline"]'),
    Operations: this.Containers.MainContainer.locator('[icon="ListOutline"]'),
  };

  SideMenuLabels = {
    Domains: this.Containers.MainContainer.locator('[class*="primaryBarRow"] ds-text:has-text("Domains")'),
  }

  async OpenMenuTab(tab: Locator) {
    await tab.click();
    await this.page.waitForTimeout(500);
    await this.page.mouse.click(0, 0); //to close info popup shown when playwright clicks on side menu button
  };
};
