import { Page, expect, Locator } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class DomainsTwoFactorAuthentication extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Elements = {
    Title: this.page.locator('text="2-Factor-Authentication"').nth(2),
    ConfigurationTitle: this.page.locator('text="Configuration"'),
    ServicesList: {
      AdminApi: this.page.locator('text="Admin API"'),
      WebUI: this.page.locator('text="WebUI"'),
      MobileApps: this.page.locator('text="Mobile Apps"'),
      ActiveSync: this.page.locator('text="ActiveSync"').last(),
      DesktopSync: this.page.locator('text="DesktopSync"'),
      DAV: this.page.locator('text="DAV"'),
      POP: this.page.locator('text="POP"'),
    },
  };

  Buttons = {
    ApplyToAllServices: this.page.locator('button', { hasText: 'APPLY TO ALL SERVICES' }),
  };

  Dropdowns = {
    GlobalWhatToTrust: this.page.locator('[class*="_tabContainer_"]').nth(0),
  };

  Inputs = {
    GlobalTrustedNetworks: this.page.locator('[name="Trusted Networks (IP ranges)"]').nth(0),
  };

  async checkAllServicesVisible() {
    await expect.soft(this.Elements.ServicesList.AdminApi).toBeVisible();
    await expect.soft(this.Elements.ServicesList.WebUI).toBeVisible();
    await expect.soft(this.Elements.ServicesList.MobileApps).toBeVisible();
    await expect.soft(this.Elements.ServicesList.ActiveSync).toBeVisible();
    await expect.soft(this.Elements.ServicesList.DesktopSync).toBeVisible();
    await expect.soft(this.Elements.ServicesList.DAV).toBeVisible();
    await expect.soft(this.Elements.ServicesList.POP).toBeVisible();
  }
}