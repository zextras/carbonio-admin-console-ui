import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsResourcesList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    TableContainer: this.page.locator('[class*="_tableContainer_"]'),
  };

  Buttons = {
    CreateResource: this.page.getByRole('button', {name: 'Create Resource'}),
  };

  Elements = {
    Title: this.page.locator('ds-text:text-is("Resources")').last(),
    SearchInput: this.page.locator('input[name="Search…"]'),
    ResourceRow: (email: string) => this.Containers.TableContainer.locator(`tr:has-text("${email}")`),
  };
};
