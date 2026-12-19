import {type Locator, type Page, expect} from '@playwright/test';

export function userNamePreferencesTab(page: Page) {
  const saveToSentSwitch = page.getByRole('switch', {name: 'Save to sent', exact: true});

  // The test sets the starting state over SOAP, so the switch must show it: a switch already in the target
  // state fails the precondition instead of skipping the click under test.
  async function switchTo(toggle: Locator, checked: boolean) {
    await expect(toggle, `The switch should start ${checked ? 'off' : 'on'}`).toBeChecked({checked: !checked});
    await toggle.click();
    await expect(toggle, `The switch should be ${checked ? 'on' : 'off'}`).toBeChecked({checked});
  }

  async function disableToggle(toggle: Locator) {
    await switchTo(toggle, false);
  }

  async function enableToggle(toggle: Locator) {
    await switchTo(toggle, true);
  }

  return {
    saveToSentSwitch,
    disableToggle,
    enableToggle,
  };
}
