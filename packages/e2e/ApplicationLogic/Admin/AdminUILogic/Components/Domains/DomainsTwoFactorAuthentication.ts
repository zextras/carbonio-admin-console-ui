import {type Page, expect} from '@playwright/test';

export function domainsTwoFactorAuthentication(page: Page) {
  const title = page.getByRole('heading', {name: '2-Factor-Authentication', exact: true});
  const configurationTitle = page.getByRole('heading', {name: 'Configuration', exact: true});
  // Each service row is a group named by its service; the apply-to-all row is "All services".
  const service = (name: string) => page.getByRole('group', {name, exact: true});
  const servicesListAdminApi = service('Admin API');
  const servicesListWebUI = service('WebUI');
  const servicesListMobileApps = service('Mobile Apps');
  const servicesListActiveSync = service('ActiveSync');
  const servicesListDesktopSync = service('DesktopSync');
  const servicesListDav = service('DAV');
  const servicesListPop = service('POP');

  const applyToAllServicesButton = page.getByRole('button', {name: 'APPLY TO ALL SERVICES', exact: true});

  const globalTrustedNetworksInput = service('All services')
    .getByRole('textbox', {name: 'Trusted Networks (IP ranges)', exact: true});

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
