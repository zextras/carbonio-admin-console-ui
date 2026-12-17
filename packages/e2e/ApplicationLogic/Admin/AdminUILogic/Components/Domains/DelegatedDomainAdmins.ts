import {type Page} from '@playwright/test';

export function delegatedDomainAdmins(page: Page) {
  const tableContainer = page.getByRole('table', {name: 'Administration Rights', exact: true});

  // "RE-INIT DOMAIN" once the domain has been initialized.
  const initDomainButton = page.getByRole('button', {name: /^(RE-)?INIT DOMAIN$/});

  const accountRow = (accountName: string) => tableContainer.getByRole('row').filter({hasText: accountName});

  return {
    initDomainButton,
    accountRow,
  };
}
