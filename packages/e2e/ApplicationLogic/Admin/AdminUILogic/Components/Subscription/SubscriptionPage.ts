import {type Page} from '@playwright/test';

export function subscriptionPage(page: Page) {
  const pageTitle = page.getByRole('heading', {name: 'Subscriptions', exact: true, level: 2});
  const activeEdition = page.getByText('Active edition', {exact: true});
  const addOns = page.getByText('Add-ons', {exact: true});

  // Each card is a region named by its title.
  const card = (name: string) => page.getByRole('region', {name, exact: true});
  const statusCard = card('Status');
  const expiresCard = card('Expires on');
  const activeEditionEmailCard = card('Email');
  const activeEditionWorkspaceCard = card('Workspace');

  // The Details and Activation token sections are expand/collapse buttons with aria-expanded.
  const sectionToggle = (name: string, expanded?: boolean) =>
    page.getByRole('button', {name, exact: true, expanded});
  const detailsSection = sectionToggle('Details');
  const activationTokenSection = sectionToggle('Activation token');
  const detailsChevronUp = sectionToggle('Details', true);
  const detailsCollapsed = sectionToggle('Details', false);
  const activationTokenChevronUp = sectionToggle('Activation token', true);
  const activationTokenCollapsed = sectionToggle('Activation token', false);

  // Add-on rows have no role; a row is shown by its add-on name.
  const addonRow = (name: string) => page.getByRole('main').getByText(name, {exact: true});

  // Trial banner (trial-banner.tsx): plain text, shown only with a trial license (ATC06-01-06 is fixme).
  const banner = page.getByText('To upgrade your license, please contact your service provider.', {exact: true});
  const badge = page.getByText(/^days? left$/);

  const showTokenButton = page.getByRole('button', {name: 'Show token', exact: true});
  const hideTokenButton = page.getByRole('button', {name: 'Hide token', exact: true});
  const moreOptionsButton = page.getByRole('button', {name: 'More options', exact: true});

  // The activation menu is named by the button that opens it (activation-token-section.tsx).
  const activationMenuList = page.getByRole('menu', {name: 'More options', exact: true});
  const activationMenuItem = (name: string) => activationMenuList.getByRole('menuitem', {name, exact: true});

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
    detailsCollapsed,
    activationTokenChevronUp,
    activationTokenCollapsed,
    showTokenButton,
    hideTokenButton,
    moreOptionsButton,
    activationMenuList,
    activationMenuItem,
  };
}
