import {type Locator, type Page, expect} from '@playwright/test';

export function userNameConfigurationTab(page: Page) {
  const groupChatsSwitch = page.locator('[data-testid="inherited-carbonioWscGroupChatCreation"]');
  const privateChatsSwitch = page.locator('[data-testid="inherited-carbonioWscPrivateChatCreation"]');
  const enableChatSwitch = page.locator('[data-testid="inherited-carbonioFeatureWscEnabled"]');
  const enableVideoCallsSwitch = page.locator('[data-testid="inherited-carbonioWscVideoCallEnabled"]');
  const showOnlineStatusSwitch = page.locator('[data-testid="inherited-carbonioWscShowUsersPresence"]');

  // Each toggle is an InheritedSwitch (ui-components inherited-switch.tsx): a switch inside the
  // `inherited-<attribute>` wrapper, followed by a reset button when the value is overridden.
  const toggleControl = (toggle: Locator) => toggle.getByRole('switch');

  async function clickToggle(toggle: Locator) {
    await toggleControl(toggle).click();
  }

  async function expectToggleEnabled(toggle: Locator) {
    await expect(toggleControl(toggle)).toBeChecked();
  }

  async function expectToggleDisabled(toggle: Locator) {
    await expect(toggleControl(toggle)).not.toBeChecked();
  }

  // The state is read without waiting, so first wait for the switch. A short wait: a missing
  // switch (a known failure) makes the test fail in 5 s instead of 20 s.
  async function waitForToggle(toggle: Locator) {
    await expect(toggleControl(toggle), 'The switch should be shown on the Configuration tab').toBeVisible({timeout: 5_000});
  }

  async function disableToggle(toggle: Locator) {
    await waitForToggle(toggle);
    if (await toggleControl(toggle).isChecked()) {
      await clickToggle(toggle);
    }
    await expectToggleDisabled(toggle);
  }

  async function enableToggle(toggle: Locator) {
    await waitForToggle(toggle);
    if (!(await toggleControl(toggle).isChecked())) {
      await clickToggle(toggle);
    }
    await expectToggleEnabled(toggle);
  }

  return {
    groupChatsSwitch,
    privateChatsSwitch,
    enableChatSwitch,
    enableVideoCallsSwitch,
    showOnlineStatusSwitch,
    disableToggle,
    enableToggle,
  };
}
