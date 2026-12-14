import {type Locator, type Page} from '@playwright/test';

// A read-only LabeledValue is a group named by its label, holding the value as its definition
// (carbonio-admin-console-ui packages/ui-components/src/components/inputs/labeled-value.tsx). `scope` narrows the
// search when the same label appears elsewhere on the page.
export function labeledValue(page: Page, label: string, scope: Page | Locator = page): Locator {
  return scope.getByRole('group', {name: label, exact: true}).getByRole('definition');
}
