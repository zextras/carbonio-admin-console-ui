import {type Locator, type Page, expect} from '@playwright/test';
import {KnownIssueTimeout} from '../../../../../TestsLogic/AdminUITests/knownIssues';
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
  // The last switch of the tab in its accessibility tree (Features > Tasks). The switches come with the
  // tab's one render, so once it is there the tab has rendered.
  const tabRendered = switchNamed('Allow access to Tasks');

  async function expectToggleEnabled(toggle: Locator) {
    await expect(toggle).toBeChecked();
  }

  async function expectToggleDisabled(toggle: Locator) {
    await expect(toggle).not.toBeChecked();
  }

  // The state is read without waiting, so first wait for the switch. A switch that the known issue
  // AccountConfigHidesChatAndFiles hides is missing once the tab has rendered, and then costs
  // KnownIssueTimeout instead of 5 s.
  async function waitForToggle(toggle: Locator) {
    await expect(tabRendered, 'The Configuration tab should be rendered').toBeVisible();
    await expect(toggle, 'The switch should be shown on the Configuration tab').toBeVisible({
      timeout: KnownIssueTimeout,
    });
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
