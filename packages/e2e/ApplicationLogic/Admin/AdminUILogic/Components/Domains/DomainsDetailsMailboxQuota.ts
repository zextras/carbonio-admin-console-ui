import {Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsDetailsMailboxQuota extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };
  Containers = {
    DropdownContainer: this.page.locator(this.mainLocators.dropdownLocator),
  };

  Snackbars = {
    Successful: this.page.locator('"The change has been saved successfully"'),
  };
  Buttons = {
    Save: this.page.locator('"Save"'),
  };
  Textboxes = {
    MaxMailboxQuotaForTheMailsGB: this.page.locator('[name="Max mailbox quota for the Mails (GB)"]'),
  };
};
