import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsGlobalGeneralSettings extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Elements = {
    Title: this.page.locator('"General Settings"').nth(1),
  };

  Input = {
    MaxQuotaPerAccount: this.page.getByRole('spinbutton', {name: 'Max quota per account in this domain (GB)', exact: true}),
  };

  Buttons = {
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
  };
};
