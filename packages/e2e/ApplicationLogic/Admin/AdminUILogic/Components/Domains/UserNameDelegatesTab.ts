import {type Page} from '@playwright/test';
import {accountDialog} from './DomainsUserNameModal';

export function userNameDelegatesTab(page: Page) {
  const dialog = accountDialog(page);
  const delegateRow = (table: string, userName: string) =>
    dialog.getByRole('table', {name: table, exact: true}).getByRole('row').filter({hasText: userName});

  const readWriteSection = (userName: string) => delegateRow('Accounts with Read/Write rights', userName);
  const sendSection = (userName: string) => delegateRow('Account with SendAs/SendonBehalf rights on', userName);

  return {
    readWriteSection,
    sendSection,
  };
}
