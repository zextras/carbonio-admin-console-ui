import type {Page} from '@playwright/test';

export function settingsTab(page: Page) {
  // No accessible name in shell: the Dark Mode select has no role or name, and its options list has no listbox role.
  const darkModeDropdown = page.getByTestId('select-dark-theme');
  const darkModeOptions = page.getByTestId('dropdown-popper-list');

  const darkModeEnabledOption = darkModeOptions.getByText('Enabled', {exact: true});
  const darkModeDisabledOption = darkModeOptions.getByText('Disabled', {exact: true});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  return {
    darkModeDropdown,
    darkModeEnabledOption,
    darkModeDisabledOption,
    saveButton,
  };
}
