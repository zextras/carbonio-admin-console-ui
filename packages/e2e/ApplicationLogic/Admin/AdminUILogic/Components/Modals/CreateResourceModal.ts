import {type Page, expect} from '@playwright/test';
import {labeledValue} from '../LabeledValue';

export function createResourceModal(page: Page) {
  const title = page.locator('ds-text:text-is("Create Resource")');
  const resourceNameInput = page.locator('[name="displayName"]');
  const nameInput = page.locator('[name="name"]');
  const maximumConflictInput = page.locator('[name="zimbraCalResMaxNumConflictsAllowed"]');
  const percentMaximumConflictInput = page.locator('[name="zimbraCalResMaxPercentConflictsAllowed"]');
  const descriptionInput = page.locator('[name="zimbraNotes"]');
  const emailInput = page.getByRole('combobox', {name: 'Enter E-mail address', exact: true});
  const searchAccountInput = page.getByRole('textbox', {name: 'Search for an account', exact: true});
  // The Create step summarises the choices as read-only LabeledValues
  // (carbonio-admin-console-ui apps/admin-ui-domains/src/views/manage/resources/resource-create-section.tsx:139-142).
  const typeValue = labeledValue(page, 'Type');
  const statusValue = labeledValue(page, 'Status');

  const detailsTab = page.locator('ds-text:text-is("Details")').nth(1);
  const sharingTab = page.locator('ds-text:text-is("SHARING")');
  const createTab = page.locator('ds-text:text-is("Create")').last();

  const typeDropdown = page.getByRole('button', {name: 'Type', exact: true});
  // The list's "Status" column header is also a button with this name, and the panel has no dialog role to scope by.
  const statusDropdown = page.getByRole('button', {name: 'Status', exact: true}).last();
  const classOfServiceDropdown = page.getByRole('button', {name: 'Class of Service', exact: true});
  const autoDeclineRecurrenceDropdown = page.getByRole('button', {name: 'Auto Decline Recurrence', exact: true});
  const setPolicyDropdown = page.getByRole('button', {name: 'Set Policy', exact: true});

  const closeButton = page.getByRole('button', {name: 'Close', exact: true});
  const cancelButton = page.locator('"CANCEL"');
  const backButton = page.locator('"BACK"');
  const nextButton = page.locator('"NEXT"');
  const addButton = page.locator('"Add"');
  const deleteButton = page.locator('"Delete"');
  const createButton = page.locator('button:has-text("Create")').last();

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
