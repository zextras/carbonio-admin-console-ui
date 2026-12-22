import {type Page} from '@playwright/test';

export function privacy(page: Page) {
  const title = page.getByRole('heading', {name: 'Privacy', exact: true, level: 2});

  const saveButton = page.getByRole('button', {name: 'Save', exact: true});

  // With `checked`, the switch matches only while it is in that state, so the spec can wait for the state.
  const toggleSwitch = (toggleName: string, checked?: boolean) =>
    page.getByRole('switch', {name: toggleName, exact: true, checked});

  return {
    title,
    saveButton,
    toggleSwitch,
  };
}
