import {type Page, expect} from '@playwright/test';

export function domainsList(page: Page) {
  const domainsListTable = page.locator('table');
  const domainsTable = page.getByRole('table', {name: 'Domains', exact: true});

  // Wait before clicking a Global side-menu entry. The Domains tab opens /manage/domains, which
  // already shows the list, and then the console replaces the address with the list's own route
  // (admin-ui-domains use-domain-navigation.ts); a click made before that is undone. The Global
  // section is drawn only once the admin's rights are loaded (GetAllEffectiveRightsRequest,
  // use-sidebar-options.ts); before that, the first "ActiveSync", "2-Factor-Authentication" or
  // "White-label Settings" entry is the one under Manage or Details, and clicking it does nothing.
  async function waitUntilOpen() {
    await expect(page, 'The Domains list should be open').toHaveURL(/\/manage\/domains\/global\/domains$/);
    await expect(domainsTable).toBeVisible();
    await expect(page.locator('ds-text[size="small"]:text-is("Global")'), 'The Global section should be shown').toBeVisible();
  }

  return {
    domainsListTable,
    waitUntilOpen,
  };
}
