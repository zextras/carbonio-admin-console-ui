import {type Page} from '@playwright/test';

export function privacy(page: Page) {
  const title = page.getByRole('heading', {name: 'Privacy', exact: true, level: 2});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  // A switch matches only while it is in the given state, so the spec can wait for that state.
  const enabledSwitch = (toggleName: string) => page.getByRole('switch', {name: toggleName, exact: true, checked: true});
  const disabledSwitch = (toggleName: string) => page.getByRole('switch', {name: toggleName, exact: true, checked: false});
  const toggleSwitch = (toggleName: string) => page.getByRole('switch', {name: toggleName, exact: true});

  return {
    title,
    saveButton,
    enabledSwitch,
    disabledSwitch,
    toggleSwitch,
  };
}
