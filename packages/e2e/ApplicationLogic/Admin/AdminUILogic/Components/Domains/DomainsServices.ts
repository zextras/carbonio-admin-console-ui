import {type Page, expect} from '@playwright/test';

export function domainsServices(page: Page) {
  const title = page.locator('ds-text', { hasText: 'Services' }).nth(2);
  const ldapStatus = page.locator('xpath=//*[contains(., "ldap-address-book is")]').first();
  const serviceDescription = page.getByText('Exposed address book folders are reachable');
  const portInfo = page.getByText('Listening on port 8636');

  const stopServiceButton = page.locator('button', { hasText: 'STOP SERVICE' });

  async function checkServiceIsRunning() {
    await expect.soft(ldapStatus).toContainText('Running');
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
