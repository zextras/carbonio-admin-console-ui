import { Page } from 'playwright';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';
import { expect } from '@playwright/test';

export class LegalHold extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Legal Hold', exact: true, level: 2}),
  };

  Toggles = {
    LegalHold: this.page.getByRole('switch', {name: 'Show only accounts on Legal Hold', exact: true}),
  }; 

  Input = {
    // The label changes once a domain is selected
    // (carbonio-admin-console-ui apps/admin-ui-legalhold/src/views/legal-hold/legal-hold-filters.tsx:69-73).
    TypeDomainName: this.page.getByRole('combobox', {name: /^(Type the exact domain name|I want to see this domain)$/}),
    SearchForAnAccount: this.page.getByRole('textbox', {name: 'Search for an account', exact: true}),
  };

  Buttons = {
    UnsetLegalHold: this.page.getByRole('button', {name: 'Unset legal hold', exact: true}),
    Restore: this.page.getByRole('button', {name: 'Restore', exact: true}),
  };


  async isDisabled(toggleName: string) {
    await expect.soft(this.page.getByRole('switch', {name: toggleName, exact: true})).not.toBeChecked();
  }

  async checkDefaultToggleStates() {
    await this.isDisabled('Show only accounts on Legal Hold');
  }
}