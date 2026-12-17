import {type Page, expect} from '@playwright/test';

export function domainsServices(page: Page) {
  const title = page.getByRole('heading', {name: 'Services', exact: true});
  // The status line reads "ldap-address-book is" followed by the status, in two texts with no role (admin console
  // apps/admin-ui-domains/src/views/global/global-services/global-services.tsx, statusLine); getByText finds
  // the line that holds both.
  const ldapStatus = page.getByText(/^ldap-address-book is\s*(running|stopped)$/i);
  const serviceDescription = page.getByText('Exposed address book folders are reachable by LDAP clients on every domain.', {
    exact: true,
  });
  const portInfo = page.getByText('Listening on port 8636.', {exact: true});

  const stopServiceButton = page.getByRole('button', {name: 'Stop service', exact: true});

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
