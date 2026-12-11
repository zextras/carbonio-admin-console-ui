import {expect, Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DomainsListTable: this.page.locator('table'),
    DomainsTable: this.page.getByRole('table', {name: 'Domains', exact: true}),
  };

  Elements = {
    SearchInput: this.page.locator(`"I'm looking for this domain…"`),
  };

  // Wait before clicking a Global side-menu entry. The Domains tab opens /manage/domains, which
  // already shows the list, and then the console replaces the address with the list's own route
  // (admin-ui-domains use-domain-navigation.ts); a click made before that is undone. The Global
  // section is drawn only once the admin's rights are loaded (GetAllEffectiveRightsRequest,
  // use-sidebar-options.ts); before that, the first "ActiveSync", "2-Factor-Authentication" or
  // "White-label Settings" entry is the one under Manage or Details, and clicking it does nothing.
  async WaitUntilOpen() {
    await expect(this.page, 'The Domains list should be open').toHaveURL(/\/manage\/domains\/global\/domains$/);
    await expect(this.Containers.DomainsTable).toBeVisible();
    await expect(this.page.locator('ds-text[size="small"]:text-is("Global")'), 'The Global section should be shown').toBeVisible();
  };
};
