import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { expect } from '@playwright/test';

export class AntivirusAntispam extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Antivirus & Antispam', exact: true, level: 2}),
  };

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Dropdowns = {
    ToleranceForSpamDelivery: this.page.getByRole('button', {name: 'Tolerance for Spam Delivery', exact: true}),
    BlockedSpamDestiny: this.page.getByRole('button', {name: 'Blocked Spam destiny', exact: true}),
    ToleranceForSpamBlocking: this.page.getByRole('button', {name: 'Tolerance for Spam Blocking', exact: true}),
    DefinitionUpdateFrequencyUnit: this.page.getByRole('button', {name: 'Frequency unit', exact: true}),
  };

  Inputs = {
    AddPrefixToSpamSubject: this.page.getByRole('textbox', {name: 'Add this prefix to the Spam mail subject', exact: true}),
    DefinitionMirrors: this.page.getByRole('textbox', {name: 'Definition Mirrors', exact: true}),
    AdditionalVirusDefinition: this.page.getByRole('textbox', {name: 'Additional Virus Definition', exact: true}),
    DefinitionUpdateFrequency: this.page.getByRole('textbox', {name: 'Definition Update Frequency', exact: true}),
  };

  Buttons = {
    // Accessibility gap: both "Add" and both "Remove" buttons have the same name and no named section to scope them
    // (carbonio-admin-console-ui apps/admin-ui-mta/src/views/mta/antivirus-and-antispam/sections/antivirus-definitions-section.tsx:137-189).
    AddDefinitionMirrors: this.page.getByRole('button', {name: 'Add', exact: true}).nth(0),
    RemoveDefinitionMirrors: this.page.getByRole('button', {name: 'Remove', exact: true}).nth(0),
    AddAdditionalVirusDefinition: this.page.getByRole('button', {name: 'Add', exact: true}).nth(1),
    RemoveAdditionalVirusDefinition: this.page.getByRole('button', {name: 'Remove', exact: true}).nth(1),
    Save: this.page.getByRole('button', {name: 'Save', exact: true}),
  };

  Tables = {
    // Accessibility gap: the two tables have no accessible name
    // (carbonio-admin-console-ui apps/admin-ui-mta/src/views/mta/antivirus-and-antispam/sections/antivirus-definitions-section.tsx:214,229).
    AntivirusMirrorsTable: this.page.getByRole('table').nth(0),
    AdditionalVirusDefinitionTable: this.page.getByRole('table').nth(1),
  };

  async isEnabled(toggleName: string) {
    await expect.soft(this.page.getByRole('switch', {name: toggleName, exact: true})).toBeChecked();
  }

  async isDisabled(toggleName: string) {
    await expect.soft(this.page.getByRole('switch', {name: toggleName, exact: true})).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isDisabled('Also check outbound messages');
    await this.isEnabled('Verify DKIM validity');
    await this.isDisabled('Disable Virus Check');
    await this.isEnabled('Warn recipients when something is quarantined');
    await this.isEnabled('Virus Block Encrypted Archive');
    await this.isEnabled('Warn admins when something is quarantined');
  }
}