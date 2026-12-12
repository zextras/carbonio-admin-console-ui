import {type Locator, type Page} from '@playwright/test';

// Accessibility gap: a read-only LabeledValue renders its label and its value as sibling spans with no
// association between them (carbonio-admin-console-ui packages/ui-components/src/components/inputs/labeled-value.tsx),
// so the value is found through the wrapper whose label has the given text. `scope` narrows the search when the
// same label appears elsewhere on the page.
export function labeledValue(page: Page, label: string, scope: Page | Locator = page): Locator {
  return scope
    .locator('[class*="_outerWrapper_"]')
    .filter({has: page.locator('[class*="_label_"]').getByText(label, {exact: true})})
    .locator('[class*="_value_"]');
}
