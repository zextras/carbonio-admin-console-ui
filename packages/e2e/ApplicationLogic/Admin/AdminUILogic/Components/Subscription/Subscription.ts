import {type Page} from '@playwright/test';
import {labeledValue} from '../LabeledValue';

export function subscription(page: Page) {
  // The current breadcrumb item's hidden "Show sections" menu repeats the same label, so only the visible one counts
  // (carbonio-admin-console-ui packages/ui-components/src/components/custom/breadcrumb-component.tsx:115,
  // breadcrumb-menu.tsx:193).
  const breadcrumbs = page
    .getByRole('navigation', {name: 'Breadcrumb'})
    .getByText('Subscriptions', {exact: true})
    .filter({visible: true});
  const detailsTitle = page.getByRole('button', {name: 'Details', exact: true});
  const activationTitle = page.getByRole('button', {name: 'Activation token', exact: true});

  const tokenValue = labeledValue(page, 'Token');

  return {
    breadcrumbs,
    detailsTitle,
    activationTitle,
    tokenValue,
  };
}
