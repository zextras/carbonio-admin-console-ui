import {type Page, expect} from '@playwright/test';
import {labeledValue} from '../LabeledValue';

export function domainsQuarantine(page: Page) {
  const title = page.getByRole('heading', {name: 'Quarantine', exact: true});

  const quarantineAccountValue = labeledValue(page, 'Quarantine Account');
  const retentionPeriodValue = labeledValue(page, 'Retention Period (value)');
  const intervalValue = labeledValue(page, 'Interval');

  const deleteAndRecreateQuarantineAccountButton = page.getByRole('button', {
    name: 'DELETE AND RE-CREATE QUARANTINE ACCOUNT',
    exact: true,
  });
  const refreshListButton = page.getByRole('button', {name: 'REFRESH LIST', exact: true});

  const messagesTable = page.getByRole('table').filter({has: page.getByRole('columnheader', {name: 'Reason', exact: true})});

  async function checkInputsNotEmpty(quarantineAccount: string) {
    await expect.soft(quarantineAccountValue, 'Quarantine Account should be the configured account').toHaveText(quarantineAccount);
    await expect.soft(retentionPeriodValue, 'Retention Period should not be empty').not.toBeEmpty();
    await expect.soft(intervalValue, 'Interval should not be empty').not.toBeEmpty();
  }

  return {
    title,
    deleteAndRecreateQuarantineAccountButton,
    refreshListButton,
    messagesTable,
    checkInputsNotEmpty,
  };
}
