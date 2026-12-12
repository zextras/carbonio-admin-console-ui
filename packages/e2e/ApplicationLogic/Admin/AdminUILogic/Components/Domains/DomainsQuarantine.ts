import {type Page, expect} from '@playwright/test';
import {labeledValue} from '../LabeledValue';

export function domainsQuarantine(page: Page) {
  const title = page.locator('text="Quarantine"').nth(2);

  const quarantineAccountValue = labeledValue(page, 'Quarantine Account');
  const retentionPeriodValue = labeledValue(page, 'Retention Period (value)');
  const intervalValue = labeledValue(page, 'Interval');

  const deleteAndRecreateQuarantineAccountButton = page.locator('button', { hasText: 'DELETE AND RE-CREATE QUARANTINE ACCOUNT' });
  const refreshListButton = page.locator('button', { hasText: 'REFRESH LIST' });

  const messagesTable = page.locator('table');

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
