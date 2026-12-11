import {type Page, expect} from '@playwright/test';

export function domainsDistributionList(page: Page) {
  const modal = page.locator('[class*="_overlayContainer_"]');
  const dropdownList = page.getByRole('listbox');

  const whoCanSendMailsDropdown = page.getByRole('button', {name: 'Who can send mails TO this list?', exact: true});

  const title = page.getByRole('heading', {name: 'Distribution Lists', exact: true, level: 1});
  const newDistributionListTitle = modal.locator('[class*="_takeAvailableSpace_"]:has-text("New Distribution List")');
  const domainLabel = modal.locator('"Type here a domain"');
  const selectedDomain = modal.locator('[class*="_outerWrapper_"]:has-text("Type here a domain") [class*="_value_"]');
  const distributionListInTable = (email: string) => page.locator(`"${email}"`).first();
  const labelByName = (label: string) => modal.locator(`"${label}"`).last();
  const accountsTable = modal.locator('[class*="_tableContainer_"]').first();

  const distributionListsTab = modal.locator('ds-text:text-is("Distribution Lists")');
  const membersTab = modal.locator('ds-text:text-is("Members")').first();
  const settingsTab = modal.locator('ds-text:text-is("Settings")');
  const createTab = modal.locator('ds-icon[icon="PowerOutline"]');

  const displayNameInput = modal.locator('[name="displayName"]');
  const listNameInput = modal.locator('[name="prefixName"]');
  const descriptionInput = modal.locator('[name="description"]');
  const notesInput = modal.locator('[name="zimbraNotes"]');
  const accountInput = page.getByRole('combobox', {name: 'Type an account…'});
  const allowedSenderInput = page.getByRole('combobox', {name: 'Type an address to add it as an allowed sender'});
  const memberUrlInput = modal.locator('[name="memberURL"]');

  const addDistributionListButton = page.getByRole('button', {name: 'Create mailing list'});
  const closeButton = page.getByRole('button', {name: 'Close', exact: true});
  const cancelButton = modal.locator('button:has-text("Cancel")');
  const nextButton = modal.locator('button:has-text("Next")');
  const backButton = modal.locator('button:has-text("Back")');
  const createButton = modal.locator('button:has-text("Create")');
  const addButton = modal.locator('button:has-text("Add")');
  const deleteButton = modal.locator('button:has-text("Delete")');
  const addOwnerButton = modal.locator('button:has-text("Add")').first();
  const deleteOwnerButton = modal.locator('button:has-text("Delete")').first();
  const addAllowedSenderButton = modal.locator('button:has-text("Add")').last();
  const deleteAllowedSenderButton = modal.locator('button:has-text("Delete")').last();

  const dynamicModeSwitch = page.getByRole('switch', {name: 'Dynamic Mode'});
  const sendNotificationToNewMembersSwitch = page.getByRole('switch', {name: 'Send to new members a notification for the share/delegation assigned to this group'});
  const hiddenFromGalSwitch = page.getByRole('switch', {name: 'Hidden from GAL'});
  const canReceiveEmailsSwitch = page.getByRole('switch', {name: 'This list can receive emails'});

  async function checkInputsVisibility() {
    await expect.soft(displayNameInput).toBeVisible();
    await expect.soft(listNameInput).toBeVisible();
    await expect.soft(domainLabel).toBeVisible();
    await expect.soft(descriptionInput).toBeVisible();
    await expect.soft(notesInput).toBeVisible();
  }

  async function checkSettingsDefaultToggleStates() {
    await expect.soft(sendNotificationToNewMembersSwitch).not.toBeChecked();
    await expect.soft(hiddenFromGalSwitch).not.toBeChecked();
    await expect.soft(canReceiveEmailsSwitch).toBeChecked();
  }

  async function checkLabelsVisibility() {
    await expect.soft(labelByName('Display Name')).toBeVisible();
    await expect.soft(labelByName('Address')).toBeVisible();
    await expect.soft(labelByName('Description')).toBeVisible();
    await expect.soft(labelByName('Notes')).toBeVisible();
    await expect.soft(labelByName('Main Settings')).toBeVisible();
    await expect.soft(labelByName('Share message to new members')).toBeVisible();
    await expect.soft(labelByName('Hidden from GAL')).toBeVisible();
    await expect.soft(labelByName('Can receive email')).toBeVisible();
    await expect.soft(labelByName('Dynamic Mode')).toBeVisible();
    await expect.soft(labelByName('Members')).toBeVisible();
  }

  return {
    modal,
    dropdownList,
    whoCanSendMailsDropdown,
    title,
    newDistributionListTitle,
    selectedDomain,
    distributionListInTable,
    accountsTable,
    distributionListsTab,
    membersTab,
    settingsTab,
    createTab,
    displayNameInput,
    listNameInput,
    accountInput,
    allowedSenderInput,
    memberUrlInput,
    addDistributionListButton,
    closeButton,
    cancelButton,
    nextButton,
    backButton,
    createButton,
    addButton,
    deleteButton,
    addOwnerButton,
    deleteOwnerButton,
    addAllowedSenderButton,
    deleteAllowedSenderButton,
    dynamicModeSwitch,
    checkInputsVisibility,
    checkSettingsDefaultToggleStates,
    checkLabelsVisibility,
  };
}
