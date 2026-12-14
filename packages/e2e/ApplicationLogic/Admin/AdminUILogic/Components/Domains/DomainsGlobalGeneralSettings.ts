import {type Page} from '@playwright/test';

export function domainsGlobalGeneralSettings(page: Page) {
  const maxQuotaPerAccountInput = page.getByRole('spinbutton', {name: 'Max quota per account in this domain (GB)', exact: true});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  return {
    maxQuotaPerAccountInput,
    saveButton,
  };
}
