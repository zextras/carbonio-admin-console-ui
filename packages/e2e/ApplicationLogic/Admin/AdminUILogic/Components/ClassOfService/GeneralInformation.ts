import {type Page} from '@playwright/test';
import {clickAndAwaitNotification} from '../../../adminActions';
import { notifications } from '../../../../Application/appData/appConstants';

export function generalInformation(page: Page) {
  const title = page.getByRole('heading', {name: 'General Information', exact: true, level: 2});
  const name = page.getByRole('textbox', {name: 'Name', exact: true});
  // Accessibility gap: for the default COS the name is a read-only LabeledValue whose label is not associated
  // with its value, and the breadcrumb shows the same text first, so the value is the last match
  // (carbonio-admin-console-ui apps/admin-ui-cos/src/views/cos/general-information/cos-info-fields.tsx:81,
  // packages/ui-components/src/components/inputs/labeled-value.tsx).
  const nameValueDefault = page.getByText('default', {exact: true}).last();
  const description = page.getByRole('textbox', {name: 'Description', exact: true});
  const notes = page.getByRole('textbox', {name: 'Notes', exact: true});

  const deleteButton = page.getByRole('button', {name: 'DELETE', exact: true});
  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  async function editCos(newName: string, newDescription: string, newNotes: string) {
    await name.fill(newName);
    await description.fill(newDescription);
    await notes.fill(newNotes);
    await clickAndAwaitNotification(page, saveButton, notifications.changesSavedSucessfully);
  }

  return {
    title,
    name,
    nameValueDefault,
    description,
    notes,
    deleteButton,
    editCos,
  };
}
