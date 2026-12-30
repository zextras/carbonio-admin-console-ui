import {type Page} from '@playwright/test';
import {accountEditor} from './DomainsUserNameModal';

export function userNameGeneralTab(page: Page) {
  const editor = accountEditor(page);

  const password = editor.getByRole('textbox', {name: 'Password', exact: true});
  const reapeatPassword = editor.getByRole('textbox', {name: 'Repeat Password', exact: true});
  const languageDropdown = page.getByRole('button', {name: 'Language', exact: true});
  const displayName = editor.getByRole('textbox', {name: 'Display Name', exact: true});
  const totalQuota = editor.getByRole('spinbutton', {name: 'Total quota(GB)', exact: true});
  // Named "Domain Name" once a domain is chosen, "Type here a domain" while typing.
  const domainField = editor.getByRole('combobox', {name: /^(Domain Name|Type here a domain)$/});

  async function enterPassword(newPassword: string) {
    await password.click();
    await password.fill(newPassword);
    await reapeatPassword.click();
    await reapeatPassword.fill(newPassword);
  }

  const languageGermanOption = page.getByRole('listbox').getByRole('option', {name: 'German - Deutsch', exact: true});

  // Moves the account to another domain: the field searches the domains as it is typed in.
  async function chooseDomain(domain: string) {
    await domainField.fill(domain);
    await domainField.click();
    await page.getByRole('listbox').getByRole('option', {name: domain, exact: true}).click();
  }

  return {
    languageDropdown,
    displayName,
    totalQuota,
    chooseDomain,
    enterPassword,
    languageGermanOption,
  };
}
