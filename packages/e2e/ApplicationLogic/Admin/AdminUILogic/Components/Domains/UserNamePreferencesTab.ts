import {type Locator, type Page, expect} from '@playwright/test';

export function userNamePreferencesTab(page: Page) {
  const saveToSentSwitch = page.getByRole('switch', {name: 'Save to sent', exact: true});

  async function clickToggle(toggle: Locator) {
    await toggle.waitFor({state: 'visible'});
    await toggle.click();
  }

  async function expectToggleEnabled(toggle: Locator) {
    await expect(toggle).toBeChecked();
  }

  async function expectToggleDisabled(toggle: Locator) {
    await expect(toggle).not.toBeChecked();
  }

  async function disableToggle(toggle: Locator) {
    if (await toggle.isChecked()) {
      await clickToggle(toggle);
    }
    await expectToggleDisabled(toggle);
  }

  async function enableToggle(toggle: Locator) {
    if (!(await toggle.isChecked())) {
      await clickToggle(toggle);
    }
    await expectToggleEnabled(toggle);
  }

  return {
    saveToSentSwitch,
    disableToggle,
    enableToggle,
  };
}
