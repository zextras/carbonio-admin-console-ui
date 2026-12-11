import {type Page, expect} from '@playwright/test';

export function domainsTwoFactorAuthentication(page: Page) {
  const title = page.locator('text="2-Factor-Authentication"').nth(2);
  const configurationTitle = page.locator('text="Configuration"');
  const servicesListAdminApi = page.locator('text="Admin API"');
  const servicesListWebUI = page.locator('text="WebUI"');
  const servicesListMobileApps = page.locator('text="Mobile Apps"');
  const servicesListActiveSync = page.locator('text="ActiveSync"').last();
  const servicesListDesktopSync = page.locator('text="DesktopSync"');
  const servicesListDav = page.locator('text="DAV"');
  const servicesListPop = page.locator('text="POP"');

  const applyToAllServicesButton = page.locator('button', { hasText: 'APPLY TO ALL SERVICES' });

  const globalTrustedNetworksInput = page.locator('[name="Trusted Networks (IP ranges)"]').nth(0);

  async function checkAllServicesVisible() {
    await expect.soft(servicesListAdminApi).toBeVisible();
    await expect.soft(servicesListWebUI).toBeVisible();
    await expect.soft(servicesListMobileApps).toBeVisible();
    await expect.soft(servicesListActiveSync).toBeVisible();
    await expect.soft(servicesListDesktopSync).toBeVisible();
    await expect.soft(servicesListDav).toBeVisible();
    await expect.soft(servicesListPop).toBeVisible();
  }

  return {
    title,
    configurationTitle,
    applyToAllServicesButton,
    globalTrustedNetworksInput,
    checkAllServicesVisible,
  };
}
