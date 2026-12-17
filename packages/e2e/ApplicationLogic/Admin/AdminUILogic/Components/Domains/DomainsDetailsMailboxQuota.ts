import {type Page} from '@playwright/test';

export function domainsDetailsMailboxQuota(page: Page) {
  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  const maxMailboxQuotaForTheMailsGbInput = page.getByRole('textbox', {name: 'Max mailbox quota for the Mails (GB)', exact: true});

  return {
    saveButton,
    maxMailboxQuotaForTheMailsGbInput,
  };
}
