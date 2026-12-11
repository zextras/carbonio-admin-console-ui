import {type Page, expect} from '@playwright/test';

export function domainsQuarantine(page: Page) {
  const title = page.locator('text="Quarantine"').nth(2);

  const quarantineAccountInput = page.locator('[class*="_outerWrapper_"]').nth(0);
  const retentionPeriodInput = page.locator('[class*="_outerWrapper_"]').nth(1);
  const intervalInput = page.locator('[class*="_outerWrapper_"]').nth(2);

  const deleteAndRecreateQuarantineAccountButton = page.locator('button', { hasText: 'DELETE AND RE-CREATE QUARANTINE ACCOUNT' });
  const refreshListButton = page.locator('button', { hasText: 'REFRESH LIST' });

  const messagesTable = page.locator('table');

  async function checkInputsNotEmpty() {
    await expect.soft(quarantineAccountInput).not.toBeEmpty();
    await expect.soft(retentionPeriodInput).not.toBeEmpty();
    await expect.soft(intervalInput).not.toBeEmpty();
  }

  return {
    title,
    deleteAndRecreateQuarantineAccountButton,
    refreshListButton,
    messagesTable,
    checkInputsNotEmpty,
  };
}
