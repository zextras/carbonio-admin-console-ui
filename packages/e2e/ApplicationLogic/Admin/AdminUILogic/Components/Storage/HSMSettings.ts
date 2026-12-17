import type {Page} from '@playwright/test';

export function hsmSettings(page: Page) {
  // The page heading is "<server> HSM Policies".
  const headerTitle = page.getByRole('heading', {name: /^.+ HSM Policies$/});

  const scheduleInput = page.getByRole('textbox', {name: 'Schedule (E.g. 0 2 * * 3)', exact: true});
  const minimumSpaceThresholdInput = page.getByRole('textbox', {name: 'Minimum Space Threshold', exact: true});

  const tableContainer = page.getByRole('table', {name: 'HSM Policies List', exact: true});
  const policyName = tableContainer.getByRole('columnheader', {name: 'Policy Name', exact: true});

  const newButton = page.getByRole('button', {name: 'New', exact: true});
  const runAllButton = page.getByRole('button', {name: 'Run All', exact: true});
  const deleteButton = page.getByRole('button', {name: 'Delete', exact: true});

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
