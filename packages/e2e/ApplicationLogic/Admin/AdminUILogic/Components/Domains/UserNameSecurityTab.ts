import {type Page} from '@playwright/test';
import {accountEditor} from './DomainsUserNameModal';

export function userNameSecurityTab(page: Page) {
  const editor = accountEditor(page);
  const recoveryEmail = editor.getByRole('textbox', {name: 'User Recovery Email', exact: true});

  return {
    recoveryEmail,
  };
}
