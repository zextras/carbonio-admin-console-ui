
import {Page} from '@playwright/test';
import {expect} from '@playwright/test';
import {BaseAdminPage} from '../../Pages/BaseAdminPage';

export class DomainsDistributionList extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  };

  Containers = {
    Modal: this.page.locator('[class*="_overlayContainer_"]'),
    DropdownList: this.page.getByRole('listbox'),
  };

  Dropdowns = {
    WhoCanSendMails: this.page.getByRole('button', {name: 'Who can send mails TO this list?', exact: true}),
  };

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Distribution Lists', exact: true, level: 1}),
    NewDistributionListTitle: this.Containers.Modal.locator('[class*="_takeAvailableSpace_"]:has-text("New Distribution List")'),
    DomainLabel: this.Containers.Modal.locator('"Type here a domain"'),
    SelectedDomain: this.Containers.Modal.locator('[class*="_outerWrapper_"]:has-text("Type here a domain") [class*="_value_"]'),
    DistributionListInTable: (email: string) => this.page.locator(`"${email}"`).first(),
    LabelByName: (label: string) => this.Containers.Modal.locator(`"${label}"`).last(),
    AccountsTable: this.Containers.Modal.locator('[class*="_tableContainer_"]').first(),
    OwnersTable: this.Containers.Modal.locator(`"Accounts that are the mailing list's owners"`),
  };

  Tabs = {
    DistributionLists: this.Containers.Modal.locator('ds-text:text-is("Distribution Lists")'),
    Members: this.Containers.Modal.locator('ds-text:text-is("Members")').first(),
    Settings: this.Containers.Modal.locator('ds-text:text-is("Settings")'),
    Create: this.Containers.Modal.locator('ds-icon[icon="PowerOutline"]'),
  };

  Inputs = {
    DisplayName: this.Containers.Modal.locator('[name="displayName"]'),
    ListName: this.Containers.Modal.locator('[name="prefixName"]'),
    Description: this.Containers.Modal.locator('[name="description"]'),
    Notes: this.Containers.Modal.locator('[name="zimbraNotes"]'),
    Account: this.page.getByRole('combobox', {name: 'Type an account…'}),
    AllowedSender: this.page.getByRole('combobox', {name: 'Type an address to add it as an allowed sender'}),
    MemberUrl: this.Containers.Modal.locator('[name="memberURL"]'),
  };

  Buttons = {
    AddDistributionList: this.page.getByRole('button', {name: 'Create mailing list'}),
    Close: this.page.getByRole('button', {name: 'Close', exact: true}),
    Cancel: this.Containers.Modal.locator('button:has-text("Cancel")'),
    Next: this.Containers.Modal.locator('button:has-text("Next")'),
    Back: this.Containers.Modal.locator('button:has-text("Back")'),
    Create: this.Containers.Modal.locator('button:has-text("Create")'),
    Add: this.Containers.Modal.locator('button:has-text("Add")'),
    Delete: this.Containers.Modal.locator('button:has-text("Delete")'),
    AddOwner: this.Containers.Modal.locator('button:has-text("Add")').first(),
    DeleteOwner: this.Containers.Modal.locator('button:has-text("Delete")').first(),
    AddAllowedSender: this.Containers.Modal.locator('button:has-text("Add")').last(),
    DeleteAllowedSender: this.Containers.Modal.locator('button:has-text("Delete")').last(),
  };

  Toggles = {
    DynamicMode: this.page.getByRole('switch', {name: 'Dynamic Mode'}),
    SendNotificationToNewMembers: this.page.getByRole('switch', {name: 'Send to new members a notification for the share/delegation assigned to this group'}),
    HiddenFromGal: this.page.getByRole('switch', {name: 'Hidden from GAL'}),
    CanReceiveEmails: this.page.getByRole('switch', {name: 'This list can receive emails'}),
  };

  async checkInputsVisibility() {
    await expect.soft(this.Inputs.DisplayName).toBeVisible();
    await expect.soft(this.Inputs.ListName).toBeVisible();
    await expect.soft(this.Elements.DomainLabel).toBeVisible();
    await expect.soft(this.Inputs.Description).toBeVisible();
    await expect.soft(this.Inputs.Notes).toBeVisible();
  }

  async checkSettingsDefaultToggleStates() {
    await expect.soft(this.Toggles.SendNotificationToNewMembers).not.toBeChecked();
    await expect.soft(this.Toggles.HiddenFromGal).not.toBeChecked();
    await expect.soft(this.Toggles.CanReceiveEmails).toBeChecked();
  }

  async checkLabelsVisibility() {
    await expect.soft(this.Elements.LabelByName('Display Name')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Address')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Description')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Notes')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Main Settings')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Share message to new members')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Hidden from GAL')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Can receive email')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Dynamic Mode')).toBeVisible();
    await expect.soft(this.Elements.LabelByName('Members')).toBeVisible();
  }
};
