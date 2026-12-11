import type {Page} from '@playwright/test';

export function settingsTab(page: Page) {
  const darkModeDropdown = page.getByTestId('select-dark-theme');

  const darkModeEnabledOption = page.locator('[data-testid="dropdown-popper-list"]').getByText('Enabled', {exact: true});
  const darkModeDisabledOption = page.locator('[data-testid="dropdown-popper-list"]').getByText('Disabled', {exact: true});

  const saveButton = page.locator('"Save"');

  return {
    darkModeDropdown,
    darkModeEnabledOption,
    darkModeDisabledOption,
    saveButton,
  };
}
