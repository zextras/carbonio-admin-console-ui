import {type Page} from '@playwright/test';
import {labeledValue} from '../LabeledValue';

export function subscription(page: Page) {
  // Checked through its accessibility tree: the current item's hidden "Show sections" menu repeats the same
  // label, and hidden elements are not in the tree.
  const breadcrumbNav = page.getByRole('navigation', {name: 'Breadcrumb', exact: true});
  const detailsTitle = page.getByRole('button', {name: 'Details', exact: true});
  const activationTitle = page.getByRole('button', {name: 'Activation token', exact: true});

  const tokenValue = labeledValue(page, 'Token');

  return {
    breadcrumbNav,
    detailsTitle,
    activationTitle,
    tokenValue,
  };
}
