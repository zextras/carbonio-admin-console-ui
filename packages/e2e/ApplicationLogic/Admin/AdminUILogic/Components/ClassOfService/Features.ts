import {type Page, expect} from '@playwright/test';

export function features(page: Page) {
  const generalCanAccessSettingsSwitch = page.getByRole('switch', {name: "Can access Settings"});
  const secondFactorAuthenticationOtpManagerSwitch = page.getByRole('switch', {name: "Allow users to configure 2FA"});
  const mailMailSignaturesSwitch = page.getByRole('switch', {name: "Mail Signatures"});
  const mailOutOfOfficeReplySwitch = page.getByRole('switch', {name: "Out of Office Reply"});
  const contactsAllowAccessSwitch = page.getByRole('switch', {name: "Allow access to Contacts"});
  const calendarAllowAccessSwitch = page.getByRole('switch', {name: "Allow access to Calendars"});
  // Shown only for a workspace-edition COS (admin console
  // apps/admin-ui-cos/src/views/cos/features/sections/files-tasks-section.tsx); a COS created without an
  // edition is a mail-edition COS.
  const filesAllowAccessSwitch = page.getByRole('switch', {name: "Allow access to Files"});
  const tasksAllowAccessSwitch = page.getByRole('switch', {name: "Allow access to Tasks"});

  const title = page.getByRole('heading', {name: 'Features', exact: true, level: 2});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  // For a mail-edition COS: the Files switch is not offered.
  async function checkDefaultToggleStates() {
    await expect.soft(generalCanAccessSettingsSwitch).toBeChecked();
    await expect.soft(secondFactorAuthenticationOtpManagerSwitch).toBeChecked();
    await expect.soft(mailMailSignaturesSwitch).toBeChecked();
    await expect.soft(mailOutOfOfficeReplySwitch).toBeChecked();
    await expect.soft(contactsAllowAccessSwitch).toBeChecked();
    await expect.soft(calendarAllowAccessSwitch).toBeChecked();
    await expect.soft(tasksAllowAccessSwitch).toBeChecked();
    await expect.soft(filesAllowAccessSwitch, 'A mail-edition COS should not offer Files').toHaveCount(0);
  }

  async function changeToggleStates() {
    await generalCanAccessSettingsSwitch.click();
    await secondFactorAuthenticationOtpManagerSwitch.click();
    await mailMailSignaturesSwitch.click();
    await mailOutOfOfficeReplySwitch.click();
    await contactsAllowAccessSwitch.click();
    await calendarAllowAccessSwitch.click();
    await tasksAllowAccessSwitch.click();
  }

  async function checkToggleStatesAfterChange() {
    await expect.soft(generalCanAccessSettingsSwitch).not.toBeChecked();
    await expect.soft(secondFactorAuthenticationOtpManagerSwitch).not.toBeChecked();
    await expect.soft(mailMailSignaturesSwitch).not.toBeChecked();
    await expect.soft(mailOutOfOfficeReplySwitch).not.toBeChecked();
    await expect.soft(contactsAllowAccessSwitch).not.toBeChecked();
    await expect.soft(calendarAllowAccessSwitch).not.toBeChecked();
    await expect.soft(tasksAllowAccessSwitch).not.toBeChecked();
  }

  return {
    title,
    saveButton,
    checkDefaultToggleStates,
    changeToggleStates,
    checkToggleStatesAfterChange,
  };
}
