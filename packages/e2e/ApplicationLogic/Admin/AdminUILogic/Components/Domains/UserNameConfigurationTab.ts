import {type Locator, type Page, expect} from '@playwright/test';
import {accountDialog} from './DomainsUserNameModal';

export function userNameConfigurationTab(page: Page) {
  // Each toggle is an InheritedSwitch (ui-components inherited-switch.tsx), a switch named by its
  // label. Names from wsc-settings.tsx: the account Configuration tab hides the Chat section
  // (AccountConfigHidesChatAndFiles).
  const switchNamed = (name: string) => accountDialog(page).getByRole('switch', {name, exact: true});
  const groupChatsSwitch = switchNamed('Users can create group chats');
  const privateChatsSwitch = switchNamed('Users can start new private chats');
  const enableChatSwitch = switchNamed('Enable Chat');
  const enableVideoCallsSwitch = switchNamed('Enable video calls');
  const showOnlineStatusSwitch = switchNamed("Show users' online status");

  async function expectToggleEnabled(toggle: Locator) {
    await expect(toggle).toBeChecked();
  }

  async function expectToggleDisabled(toggle: Locator) {
    await expect(toggle).not.toBeChecked();
  }

  // The state is read without waiting, so first wait for the switch. A short wait: a missing
  // switch (a known failure) makes the test fail in 5 s instead of 20 s.
  async function waitForToggle(toggle: Locator) {
    await expect(toggle, 'The switch should be shown on the Configuration tab').toBeVisible({timeout: 5_000});
  }

  async function disableToggle(toggle: Locator) {
    await waitForToggle(toggle);
    if (await toggle.isChecked()) {
      await toggle.click();
    }
    await expectToggleDisabled(toggle);
  }

  async function enableToggle(toggle: Locator) {
    await waitForToggle(toggle);
    if (!(await toggle.isChecked())) {
      await toggle.click();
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
