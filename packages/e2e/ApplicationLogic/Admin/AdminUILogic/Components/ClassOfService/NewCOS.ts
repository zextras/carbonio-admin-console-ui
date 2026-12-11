import {type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import { notifications } from '../../../../Application/appData/appConstants';

export function newCos(page: Page) {
  const cosNameInput = page.getByRole('textbox', {name: 'Class of service name', exact: true})
      .or(page.getByRole('textbox', {name: 'Cos Name', exact: true}));
  const descriptionInput = page.getByRole('textbox', {name: 'Description', exact: true});
  const notesInput = page.getByRole('textbox', {name: 'Notes', exact: true});

  // Only the wizard has it.
  const nextButton = page.getByRole('button', {name: /^next$/i});
  // Accessibility gap: the form's "Create" button has the same name as the header "Create" button, and
  // neither is inside a named landmark (carbonio-admin-console-ui
  // apps/admin-ui-cos/src/views/cos/create-new-cos/parts/step-footer.tsx:33-35). The header one comes first.
  const createButton = page.getByRole('button', {name: 'Create', exact: true}).nth(1);

  async function fillAndCreate(cosName: string, description: string, notes: string) {
    await cosNameInput.fill(cosName);
    await descriptionInput.fill(description);
    await notesInput.fill(notes);
    if (await nextButton.isVisible()) {
      await nextButton.click();
    }
    await clickAndAwaitNotification(page, createButton, notifications.itemCreated(cosName));
  }

  return {
    fillAndCreate,
  };
}
