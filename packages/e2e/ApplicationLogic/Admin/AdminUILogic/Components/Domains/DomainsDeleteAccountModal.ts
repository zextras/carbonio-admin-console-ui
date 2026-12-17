import {type Page} from '@playwright/test';

export function domainsDeleteAccountModal(page: Page, account: string) {
  const dialog = page.getByRole('dialog', {name: `You are deleting ${account} account`, exact: true});

  const deleteButton = dialog.getByRole('button', {name: 'Delete it', exact: true});

  return {
    deleteButton,
  };
}
