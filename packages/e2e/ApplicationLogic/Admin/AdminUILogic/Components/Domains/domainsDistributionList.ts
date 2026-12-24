import {type Page, expect} from '@playwright/test';
import {labeledValue} from '../LabeledValue';
import {escapeRegExp} from '../../../adminActions';

export function domainsDistributionList(page: Page) {
  const modal = page.getByRole('dialog', {name: 'New Distribution List', exact: true});
  const dropdownList = page.getByRole('listbox');

  const whoCanSendMailsDropdown = page.getByRole('button', {name: 'Who can send mails TO this list?', exact: true});

  const title = page.getByRole('heading', {name: 'Distribution Lists', exact: true, level: 1});
  const newDistributionListTitle = modal.getByRole('heading', {name: 'New Distribution List', exact: true});
  // Read-only values (Type here a domain, the summary step) are groups named by their label: term + definition.
  const domainLabel = modal.getByRole('group', {name: 'Type here a domain', exact: true}).getByRole('term');
  const selectedDomain = labeledValue(page, 'Type here a domain', modal);
  const distributionListInTable = (email: string) => page.getByRole('main').getByRole('row').filter({hasText: email});
  const summaryLabel = (label: string) => modal.getByRole('group', {name: label, exact: true}).getByRole('term');
  const summaryHeading = (label: string) => modal.getByRole('heading', {name: label, exact: true});
  const accountsTable = modal.getByRole('table', {name: 'Members', exact: true});

  const step = (label: string) =>
    modal.getByRole('button', {name: new RegExp(String.raw`^Step \d+: ${escapeRegExp(label)}$`)});
  const distributionListsTab = step('Distribution Lists');
  const membersTab = step('Members');
  const settingsTab = step('Settings');
  const createTab = step('Create');

  const displayNameInput = modal.getByRole('textbox', {name: 'Display Name', exact: true});
  const listNameInput = modal.getByRole('textbox', {name: 'List Name', exact: true});
  const descriptionInput = modal.getByRole('textbox', {name: 'Description', exact: true});
  const notesInput = modal.getByRole('textbox', {name: 'Notes', exact: true});
  const accountInput = page.getByRole('combobox', {name: 'Type an account…', exact: true});
  const allowedSenderInput = page.getByRole('combobox', {name: 'Type an address to add it as an allowed sender', exact: true});
  const memberUrlInput = modal.getByRole('textbox', {name: "Distribution List's URL", exact: true});

  const button = (name: string) => modal.getByRole('button', {name, exact: true});
  const addDistributionListButton = page.getByRole('button', {name: 'Create distribution list', exact: true});
  const closeButton = button('Close');
  const cancelButton = button('Cancel');
  const nextButton = button('NEXT');
  const backButton = button('BACK');
  const createButton = button('Create');
  // Members step: one Add/Delete pair. Settings step: one pair per section group.
  const addButton = button('Add');
  const deleteButton = button('Delete');
  const ownersSettings = modal.getByRole('group', {name: 'Owners’ Settings', exact: true});
  const sendingOptions = modal.getByRole('group', {name: 'Sending Options', exact: true});
  const addOwnerButton = ownersSettings.getByRole('button', {name: 'Add', exact: true});
  const deleteOwnerButton = ownersSettings.getByRole('button', {name: 'Delete', exact: true});
  const addAllowedSenderButton = sendingOptions.getByRole('button', {name: 'Add', exact: true});
  const deleteAllowedSenderButton = sendingOptions.getByRole('button', {name: 'Delete', exact: true});

  const dynamicModeSwitch = page.getByRole('switch', {name: 'Dynamic Mode', exact: true});
  const sendNotificationToNewMembersSwitch = page.getByRole('switch', {name: 'Send to new members a notification for the share/delegation assigned to this group', exact: true});
  const hiddenFromGalSwitch = page.getByRole('switch', {name: 'Hidden from GAL', exact: true});
  const canReceiveEmailsSwitch = page.getByRole('switch', {name: 'This list can receive emails', exact: true});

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
    await expect.soft(summaryLabel('Display Name')).toBeVisible();
    await expect.soft(summaryLabel('Address')).toBeVisible();
    await expect.soft(summaryLabel('Description')).toBeVisible();
    await expect.soft(summaryLabel('Notes')).toBeVisible();
    await expect.soft(summaryHeading('Main Settings')).toBeVisible();
    await expect.soft(summaryLabel('Share message to new members')).toBeVisible();
    await expect.soft(summaryLabel('Hidden from GAL')).toBeVisible();
    await expect.soft(summaryLabel('Can receive email')).toBeVisible();
    await expect.soft(summaryLabel('Dynamic Mode')).toBeVisible();
    await expect.soft(summaryHeading('Members')).toBeVisible();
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
