import {type Page} from '@playwright/test';

export function domainsDetailsMailboxQuota(page: Page) {
  const saveButton = page.locator('"Save"');

  const maxMailboxQuotaForTheMailsGbInput = page.locator('[name="Max mailbox quota for the Mails (GB)"]');

  return {
    saveButton,
    maxMailboxQuotaForTheMailsGbInput,
  };
}
