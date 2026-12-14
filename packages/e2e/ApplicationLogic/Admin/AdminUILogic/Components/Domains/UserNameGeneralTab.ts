import {type Page} from '@playwright/test';
import {accountDialog} from './DomainsUserNameModal';

export function userNameGeneralTab(page: Page) {
  const dialog = accountDialog(page);

  const password = dialog.getByRole('textbox', {name: 'Password', exact: true});
  const reapeatPassword = dialog.getByRole('textbox', {name: 'Repeat Password', exact: true});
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
