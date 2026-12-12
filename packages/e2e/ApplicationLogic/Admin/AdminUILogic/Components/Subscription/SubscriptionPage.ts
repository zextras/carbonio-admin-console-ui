import {type Page} from '@playwright/test';

export function subscriptionPage(page: Page) {
  const pageTitle = page.getByRole('heading', {name: 'Subscriptions', exact: true, level: 2});
  const activeEdition = page.getByText('Active edition', {exact: true});
  const addOns = page.getByText('Add-ons', {exact: true});

  // The cards have no role or accessible name; each is the `_card_` element holding its own label
  // (carbonio-admin-console-ui apps/admin-ui-subscription/src/views/subscription/parts/cards/subscription-status.tsx,
  // subscription-expiry.tsx).
  const card = (label: string) =>
    page.locator('[class*="_card_"]').filter({has: page.getByText(label, {exact: true})});
  const statusCard = card('Status');
  const expiresCard = card('Expires on');
  const activeEditionEmailCard = page.locator('[class*="_editionCard_"]').nth(0);
  const activeEditionWorkspaceCard = page.locator('[class*="_editionCard_"]').nth(1);

  const detailsSection = page.locator('[class*="_detailsSection_"]').nth(0);
  const activationTokenSection = page.locator('[class*="_detailsSection_"]').nth(1);
  const addonRow = (name: string) => page.locator(`[class*="_addonRow"]:has-text("${name}")`);

  const banner = page.locator('[class*="_banner_"]');
  const badge = page.locator('[class*="_badge_"]');

  // Accessibility gap: the Details and Activation token toggles have no aria-expanded, so the expanded state is only
  // visible through the chevron icon (carbonio-admin-console-ui
  // apps/admin-ui-subscription/src/views/subscription/parts/sections/details-section.tsx:28-33,
  // parts/sections/activation-token-section.tsx:148-149).
  const detailsChevronUp = page.getByRole('button', {name: 'Details', exact: true}).locator('ds-icon[icon="ChevronUp"]');
  const activationTokenChevronUp = page.getByRole('button', {name: 'Activation token', exact: true}).locator('ds-icon[icon="ChevronUp"]');

  const showTokenButton = page.getByRole('button', {name: 'Show token', exact: true});
  const hideTokenButton = page.getByRole('button', {name: 'Hide token', exact: true});
  const moreOptionsButton = page.getByRole('button', {name: 'More options', exact: true});

  const activationMenuList = page.locator('[class*="_activationMenuList_"]');
  const activationMenuItem = (name: string) => page.getByRole('button', {name: name, exact: true});

  return {
    pageTitle,
    activeEdition,
    addOns,
    statusCard,
    expiresCard,
    activeEditionEmailCard,
    activeEditionWorkspaceCard,
    detailsSection,
    activationTokenSection,
    addonRow,
    banner,
    badge,
    detailsChevronUp,
    activationTokenChevronUp,
    showTokenButton,
    hideTokenButton,
    moreOptionsButton,
    activationMenuList,
    activationMenuItem,
  };
}
