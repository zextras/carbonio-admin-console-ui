import {type Page} from '@playwright/test';

// Asked when leaving a page with unsaved changes (ui-components RouteLeavingGuard).
export function unsavedChangesModal(page: Page) {
  const dialog = page.getByRole('dialog', {name: 'You have unsaved changes', exact: true});

  const leaveAnywayButton = dialog.getByRole('button', {name: 'Leave anyway', exact: true});
  const saveAndLeaveButton = dialog.getByRole('button', {name: 'Save and leave', exact: true});

  return {
    dialog,
    leaveAnywayButton,
    saveAndLeaveButton,
  };
}
