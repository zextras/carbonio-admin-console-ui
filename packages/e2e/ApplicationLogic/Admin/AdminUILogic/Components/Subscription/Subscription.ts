import { Page, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class Subscription extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Elements = {
    // The current breadcrumb item is marked aria-current="page"; its "Show sections" menu repeats the same label
    // (carbonio-admin-console-ui packages/ui-components/src/components/custom/breadcrumb-component.tsx:115,
    // breadcrumb-menu.tsx:193).
    Breadcrumbs: this.page.getByRole('navigation', {name: 'Breadcrumb'}).locator('[aria-current="page"]').filter({hasText: 'Subscriptions'}),
    DetailsTitle: this.page.getByRole('button', {name: 'Details', exact: true}),
    ActivationTitle: this.page.getByRole('button', {name: 'Activation token', exact: true}),
  };

  Buttons = {
    Deactivate: this.page.locator('"Deactivate"'),
    Renew: this.page.locator('"RENEW"'),
  };

  Inputs = {
    Token: this.page.locator('label:has-text("Token") + div input'),
  };
};
