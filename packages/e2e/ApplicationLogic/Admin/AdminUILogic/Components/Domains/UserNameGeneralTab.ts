import {type Page} from '@playwright/test';
import {accountEditor} from './DomainsUserNameModal';

export function userNameGeneralTab(page: Page) {
  const editor = accountEditor(page);

  const password = editor.getByRole('textbox', {name: 'Password', exact: true});
  const reapeatPassword = editor.getByRole('textbox', {name: 'Repeat Password', exact: true});
  const languageDropdown = page.getByRole('button', {name: 'Language', exact: true});

  async function enterPassword(newPassword: string) {
    await password.click();
    await password.fill(newPassword);
    await reapeatPassword.click();
    await reapeatPassword.fill(newPassword);
  }

  const languageGermanOption = page.getByRole('listbox').getByRole('option', {name: 'German - Deutsch', exact: true});

  return {
    languageDropdown,
    enterPassword,
    languageGermanOption,
  };
}
