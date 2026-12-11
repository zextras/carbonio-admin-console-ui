import {type Page} from '@playwright/test';

export function subscription(page: Page) {
  // The current breadcrumb item is marked aria-current="page"; its "Show sections" menu repeats the same label
  // (carbonio-admin-console-ui packages/ui-components/src/components/custom/breadcrumb-component.tsx:115,
  // breadcrumb-menu.tsx:193).
  const breadcrumbs = page.getByRole('navigation', {name: 'Breadcrumb'}).locator('[aria-current="page"]').filter({hasText: 'Subscriptions'});
  const detailsTitle = page.getByRole('button', {name: 'Details', exact: true});
  const activationTitle = page.getByRole('button', {name: 'Activation token', exact: true});

  const deactivateButton = page.locator('"Deactivate"');
  const renewButton = page.locator('"RENEW"');

  const tokenInput = page.locator('label:has-text("Token") + div input');

  return {
    breadcrumbs,
    detailsTitle,
    activationTitle,
    deactivateButton,
    renewButton,
    tokenInput,
  };
}
