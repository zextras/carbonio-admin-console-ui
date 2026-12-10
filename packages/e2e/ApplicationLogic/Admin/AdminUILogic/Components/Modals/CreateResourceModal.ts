import {expect, Page} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class CreateResourceModal extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Elements = {
    Title: this.page.locator('ds-text:text-is("Create Resource")'),
    ResourceNameInput: this.page.locator('[name="displayName"]'),
    NameInput: this.page.locator('[name="name"]'),
    MaximumConflictInput: this.page.locator('[name="zimbraCalResMaxNumConflictsAllowed"]'),
    PercentMaximumConflictInput: this.page.locator('[name="zimbraCalResMaxPercentConflictsAllowed"]'),
    DescriptionInput: this.page.locator('[name="zimbraNotes"]'),
    EmailInput: this.page.getByRole('combobox', {name: 'Enter E-mail address', exact: true}),
    SearchAccountInput: this.page.getByRole('textbox', {name: 'Search for an account', exact: true}),
    TypeValue: this.page.locator('"Meeting Room"'),
    StatusValue: this.page.locator('"Active"'),
  };

  Tabs = {
    Details: this.page.locator('ds-text:text-is("Details")').nth(1),
    Sharing: this.page.locator('ds-text:text-is("SHARING")'),
    Create: this.page.locator('ds-text:text-is("Create")').last(),
  };

  Dropdowns = {
    Type: this.page.getByRole('button', {name: 'Type', exact: true}),
    // The list's "Status" column header is also a button with this name, and the panel has no dialog role to scope by.
    Status: this.page.getByRole('button', {name: 'Status', exact: true}).last(),
    ClassOfService: this.page.getByRole('button', {name: 'Class of Service', exact: true}),
    AutoDeclineRecurrence: this.page.getByRole('button', {name: 'Auto Decline Recurrence', exact: true}),
    SetPolicy: this.page.getByRole('button', {name: 'Set Policy', exact: true}),
  };

  Buttons = {
    Close: this.page.getByRole('button', {name: 'Close', exact: true}),
    Cancel: this.page.locator('"CANCEL"'),
    Back: this.page.locator('"BACK"'),
    Next: this.page.locator('"NEXT"'),
    Add: this.page.locator('"Add"'),
    Delete: this.page.locator('"Delete"'),
    Create: this.page.locator('button:has-text("Create")').last(),
  };

  async checkInputsAreVisible() {
    await expect(this.Elements.ResourceNameInput, 'Resource Name input should be visible').toBeVisible();
    await expect(this.Elements.NameInput, 'Name input should be visible').toBeVisible();
    await expect(this.Elements.MaximumConflictInput, 'Maximum Conflict input should be visible').toBeVisible();
    await expect(this.Elements.PercentMaximumConflictInput, '% Maximum Conflict input should be visible').toBeVisible();
    await expect(this.Elements.DescriptionInput, 'Description input should be visible').toBeVisible();
  };

  async checkDropdownsAreVisible() {
    await expect(this.Dropdowns.Type, 'Type dropdown should be visible').toBeVisible();
    await expect(this.Dropdowns.Status, 'Status dropdown should be visible').toBeVisible();
    await expect(this.Dropdowns.ClassOfService, 'Class of Service dropdown should be visible').toBeVisible();
    await expect(this.Dropdowns.AutoDeclineRecurrence, 'Auto Decline Recurrence dropdown should be visible').toBeVisible();
    await expect(this.Dropdowns.SetPolicy, 'Set Policy dropdown should be visible').toBeVisible();
  };
};
