import {type Page, expect} from '@playwright/test';

export function domainsServices(page: Page) {
  const title = page.locator('ds-text', { hasText: 'Services' }).nth(2);
  // The status line reads "ldap-address-book is" followed by the status (admin console
  // apps/admin-ui-domains/src/views/global/global-services/global-services.tsx, statusLine).
  const ldapStatus = page.locator('[class*="_statusLine_"]').filter({hasText: 'ldap-address-book is'});
  const serviceDescription = page.getByText('Exposed address book folders are reachable');
  const portInfo = page.getByText('Listening on port 8636');

  const stopServiceButton = page.locator('button', { hasText: 'STOP SERVICE' });

  async function checkServiceIsRunning() {
    await expect.soft(ldapStatus, 'The LDAP address book should be running').toHaveText(/^ldap-address-book is\s*running$/i);
    await expect.soft(stopServiceButton).toBeVisible();
  }

  return {
    title,
    serviceDescription,
    portInfo,
    stopServiceButton,
    checkServiceIsRunning,
  };
}
