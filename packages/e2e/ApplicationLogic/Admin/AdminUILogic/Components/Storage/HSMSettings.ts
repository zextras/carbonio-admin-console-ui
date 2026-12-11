import type {Page} from '@playwright/test';

export function hsmSettings(page: Page) {
  const headerTitle = page.locator('"HSM Settings"').first();
  const policyName = page.locator('"Policy Name"');

  const scheduleInput = page.getByRole('textbox', {name: 'Schedule (E.g. 0 2 * * 3)', exact: true});
  const minimumSpaceThresholdInput = page.getByRole('textbox', {name: 'Minimum Space Threshold', exact: true});

  const tableContainer = page.locator('[class*="_tableContainer_"]', { hasText: 'Policy Name' });

  const newButton = page.locator('button:has-text("NEW")');
  const runAllButton = page.locator('button:has-text("Run All")');
  const deleteButton = page.locator('button:has-text("Delete")');

  return {
    headerTitle,
    policyName,
    scheduleInput,
    minimumSpaceThresholdInput,
    tableContainer,
    newButton,
    runAllButton,
    deleteButton,
  };
}
