import type {Page} from '@playwright/test';

export function deleteCosModal(page: Page) {
  // Titled "Deleting <COS name>" (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/general-information/delete-cos-modal.tsx).
  const dialog = page.getByRole('dialog', {name: /^Deleting /});

  const confirmButton = dialog.getByRole('button', {name: 'Yes, Delete', exact: true});

  return {
    confirmButton,
  };
}
