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
  // The header has its own "Create" button; the form's is in the main area.
  const createButton = page.getByRole('main').getByRole('button', {name: 'Create', exact: true});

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
