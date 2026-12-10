import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { expect, Page } from '@playwright/test';

export class HSMSettings extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Title = {
    HeaderTitle: this.page.locator('"HSM Settings"').first(),
    PolicyName: this.page.locator('"Policy Name"'),
  };
  
  Input = {
    Schedule: this.page.getByRole('textbox', {name: 'Schedule (E.g. 0 2 * * 3)', exact: true}),
    MinimumSpaceThreshold: this.page.getByRole('textbox', {name: 'Minimum Space Threshold', exact: true}),
  };

  Elements = {
    TableContainer: this.page.locator('[class*="_tableContainer_"]', { hasText: 'Policy Name' }),
  };

  Buttons = {
    New: this.page.locator('button:has-text("NEW")'), 
    RunAll: this.page.locator('button:has-text("Run All")'),
    Delete: this.page.locator('button:has-text("Delete")'),
  };

  Toggles = {
    EnableSchedule: this.page.getByRole('switch', {name: 'Enable Schedule', exact: true}),
    ApplyDeduplication: this.page.getByRole('switch', {name: 'Apply Deduplication after scheduled HSM', exact: true}),
  }; 

  async isDisabled(toggleName: string) {
    await expect.soft(this.page.getByRole('switch', {name: toggleName, exact: true})).not.toBeChecked();
  }
  async checkDefaultToggleStates( ) {
    await this.isDisabled('Enable Schedule');
    await this.isDisabled('Apply Deduplication after scheduled HSM');
  }
}
