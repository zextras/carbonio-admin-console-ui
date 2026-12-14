import {type Page, expect} from '@playwright/test';
import {labeledValue} from '../LabeledValue';

export function createResourceModal(page: Page) {
  // A side panel named by its title (carbonio-admin-console-ui
  // apps/admin-ui-domains/src/views/manage/resources/create-resource.tsx); the list behind it stays usable and
  // has its own "Status" column button.
  const dialog = page.getByRole('dialog', {name: 'Create Resource', exact: true});

  const title = dialog.getByRole('heading', {name: 'Create Resource', exact: true});
  const resourceNameInput = dialog.getByRole('textbox', {name: 'ResourceName', exact: true});
  const nameInput = dialog.getByRole('textbox', {name: 'Name', exact: true});
  const maximumConflictInput = dialog.getByRole('spinbutton', {name: 'Maximum Conflict', exact: true});
  const percentMaximumConflictInput = dialog.getByRole('spinbutton', {name: '% Maximum Conflict', exact: true});
  const descriptionInput = dialog.getByRole('textbox', {name: 'Description', exact: true});
  const emailInput = dialog.getByRole('combobox', {name: 'Enter E-mail address', exact: true});
  const searchAccountInput = dialog.getByRole('textbox', {name: 'Search for an account', exact: true});
  // The Create step summarises the choices as read-only LabeledValues
  // (carbonio-admin-console-ui apps/admin-ui-domains/src/views/manage/resources/resource-create-section.tsx:139-142).
  const typeValue = labeledValue(page, 'Type', dialog);
  const statusValue = labeledValue(page, 'Status', dialog);

  const detailsTab = dialog.getByRole('button', {name: /^Step \d+: Details$/});
  const sharingTab = dialog.getByRole('button', {name: /^Step \d+: SHARING$/});
  const createTab = dialog.getByRole('button', {name: /^Step \d+: Create$/});

  const typeDropdown = dialog.getByRole('button', {name: 'Type', exact: true});
  const statusDropdown = dialog.getByRole('button', {name: 'Status', exact: true});
  const classOfServiceDropdown = dialog.getByRole('button', {name: 'Class of Service', exact: true});
  const autoDeclineRecurrenceDropdown = dialog.getByRole('button', {name: 'Auto Decline Recurrence', exact: true});
  const setPolicyDropdown = dialog.getByRole('button', {name: 'Set Policy', exact: true});

  const closeButton = dialog.getByRole('button', {name: 'Close', exact: true});
  const cancelButton = dialog.getByRole('button', {name: 'CANCEL', exact: true});
  const backButton = dialog.getByRole('button', {name: 'BACK', exact: true});
  const nextButton = dialog.getByRole('button', {name: 'NEXT', exact: true});
  const addButton = dialog.getByRole('button', {name: 'Add', exact: true});
  const deleteButton = dialog.getByRole('button', {name: 'Delete', exact: true});
  const createButton = dialog.getByRole('button', {name: 'Create', exact: true});

  async function checkInputsAreVisible() {
    await expect(resourceNameInput, 'Resource Name input should be visible').toBeVisible();
    await expect(nameInput, 'Name input should be visible').toBeVisible();
    await expect(maximumConflictInput, 'Maximum Conflict input should be visible').toBeVisible();
    await expect(percentMaximumConflictInput, '% Maximum Conflict input should be visible').toBeVisible();
    await expect(descriptionInput, 'Description input should be visible').toBeVisible();
  }

  async function checkDropdownsAreVisible() {
    await expect(typeDropdown, 'Type dropdown should be visible').toBeVisible();
    await expect(statusDropdown, 'Status dropdown should be visible').toBeVisible();
    await expect(classOfServiceDropdown, 'Class of Service dropdown should be visible').toBeVisible();
    await expect(autoDeclineRecurrenceDropdown, 'Auto Decline Recurrence dropdown should be visible').toBeVisible();
    await expect(setPolicyDropdown, 'Set Policy dropdown should be visible').toBeVisible();
  }

  return {
    title,
    resourceNameInput,
    nameInput,
    emailInput,
    searchAccountInput,
    typeValue,
    statusValue,
    detailsTab,
    sharingTab,
    createTab,
    closeButton,
    cancelButton,
    backButton,
    nextButton,
    addButton,
    deleteButton,
    createButton,
    checkInputsAreVisible,
    checkDropdownsAreVisible,
  };
}
