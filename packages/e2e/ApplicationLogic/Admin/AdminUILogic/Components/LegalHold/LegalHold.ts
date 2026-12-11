import {expect, type Page} from '@playwright/test';

export function legalHold(page: Page) {
  const title = page.getByRole('heading', {name: 'Legal Hold', exact: true, level: 2});

  // The label changes once a domain is selected
  // (carbonio-admin-console-ui apps/admin-ui-legalhold/src/views/legal-hold/legal-hold-filters.tsx:69-73).
  const typeDomainNameInput = page.getByRole('combobox', {name: /^(Type the exact domain name|I want to see this domain)$/});
  const searchForAnAccountInput = page.getByRole('textbox', {name: 'Search for an account', exact: true});

  const unsetLegalHoldButton = page.getByRole('button', {name: 'Unset legal hold', exact: true});
  const restoreButton = page.getByRole('button', {name: 'Restore', exact: true});

  async function isDisabled(toggleName: string) {
    await expect.soft(page.getByRole('switch', {name: toggleName, exact: true})).not.toBeChecked();
  }

  async function checkDefaultToggleStates() {
    await isDisabled('Show only accounts on Legal Hold');
  }

  return {
    title,
    typeDomainNameInput,
    searchForAnAccountInput,
    unsetLegalHoldButton,
    restoreButton,
    checkDefaultToggleStates,
  };
}
