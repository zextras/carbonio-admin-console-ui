import {type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import { notifications } from '../../../../Application/appData/appConstants';

// The header's "Create New COS" opens the creation wizard
// (carbonio-admin-console-ui apps/admin-ui-cos/src/views/app-view.tsx, CreateNewCos).
export function newCos(page: Page) {
  const cosNameInput = page.getByRole('textbox', {name: 'Class of service name', exact: true});
  const descriptionInput = page.getByRole('textbox', {name: 'Description', exact: true});
  const notesInput = page.getByRole('textbox', {name: 'Notes', exact: true});

  const nextButton = page.getByRole('button', {name: 'NEXT', exact: true});
  // The header has its own "Create" button; the form's is in the main area.
  const createButton = page.getByRole('main').getByRole('button', {name: 'Create', exact: true});

  async function fillAndCreate(cosName: string, description: string, notes: string) {
    await cosNameInput.fill(cosName);
    await descriptionInput.fill(description);
    await notesInput.fill(notes);
    await nextButton.click();
    await clickAndAwaitNotification(page, createButton, notifications.itemCreated(cosName));
  }

  return {
    fillAndCreate,
  };
}
