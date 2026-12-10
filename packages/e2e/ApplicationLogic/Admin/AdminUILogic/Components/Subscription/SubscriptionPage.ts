import { Page } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class SubscriptionPage extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Titles = {
    PageTitle: this.page.getByRole('heading', {name: 'Subscriptions', exact: true, level: 2}),
    ActiveEdition: this.page.getByText('Active edition', {exact: true}),
    AddOns: this.page.getByText('Add-ons', {exact: true}),
  };

  Cards = {
    Status: this.page.locator('[class*="card"]').nth(0),
    Expires: this.page.locator('[class*="card"]').nth(1),
    ActiveEditionEmail: this.page.locator('[class*="_editionCard_"]').nth(0),
    ActiveEditionWorkspace: this.page.locator('[class*="_editionCard_"]').nth(1),
  };

  Sections = {
    Details: this.page.locator('[class*="_detailsSection_"]').nth(0),
    ActivationToken: this.page.locator('[class*="_detailsSection_"]').nth(1),
    AddonRow: (name: string) => this.page.locator(`[class*="_addonRowActive_"]:has-text("${name}")`),
  };

  Elements = {
    Banner: this.page.locator('[class*="_banner_"]'),
    Badge: this.page.locator('[class*="_badge_"]'),
  };

  // Accessibility gap: the Details and Activation token toggles have no aria-expanded, so the expanded state is only
  // visible through the chevron icon (carbonio-admin-console-ui
  // apps/admin-ui-subscription/src/views/subscription/parts/sections/details-section.tsx:28-33,
  // parts/sections/activation-token-section.tsx:148-149).
  Chevrons = {
    DetailsChevronUp: this.page.getByRole('button', {name: 'Details', exact: true}).locator('ds-icon[icon="ChevronUp"]'),
    ActivationTokenChevronUp: this.page.getByRole('button', {name: 'Activation token', exact: true}).locator('ds-icon[icon="ChevronUp"]'),
  };

  Buttons = {
    UpdateData: this.page.getByRole('button', {name: 'Update data', exact: true}),
    ShowToken: this.page.getByRole('button', {name: 'Show token', exact: true}),
    HideToken: this.page.getByRole('button', {name: 'Hide token', exact: true}),
    MoreOptions: this.page.getByRole('button', {name: 'More options', exact: true}),
  };

  Menus = {
    ActivationMenuList: this.page.locator('[class*="_activationMenuList_"]'),
    ActivationMenuItem: (name: string) => this.page.getByRole('button', {name: name, exact: true}),
  };
}


