import {type Page} from '@playwright/test';

// The trail at the top of every page (ui-components page-header.tsx).
export function adminBreadcrumb(page: Page) {
  return page.getByRole('navigation', {name: 'Breadcrumb', exact: true});
}
