import {type Locator, type Page, expect} from '@playwright/test';
import {KnownIssueTimeout} from '../../../../../TestsLogic/AdminUITests/knownIssues';
import {accountEditor} from './DomainsUserNameModal';

export function userNameConfigurationTab(page: Page) {
  // Each toggle is an InheritedSwitch (ui-components inherited-switch.tsx), a switch named by its
  // label. Names from wsc-settings.tsx: the account Configuration tab hides the Chat section
  // (AccountConfigHidesChatAndFiles).
  const switchNamed = (name: string) => accountEditor(page).getByRole('switch', {name, exact: true});
  const enableChatSwitch = switchNamed('Enable Chat');
  // The last switch of the tab in its accessibility tree (Features > Tasks). The switches come with the
  // tab's one render, so once it is there the tab has rendered.
  const tabRendered = switchNamed('Allow access to Tasks');

  async function expectToggleEnabled(toggle: Locator) {
    await expect(toggle).toBeChecked();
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

  // The test turns the setting off first (over SOAP), so the switch must start off: a switch that shows on is a
  // failure of the precondition, not something to skip the click for.
  async function enableToggle(toggle: Locator) {
    await waitForToggle(toggle);
    await expect(toggle, 'The switch should start off').toBeChecked({checked: false});
    await toggle.click();
    await expectToggleEnabled(toggle);
  }

  return {
    enableChatSwitch,
    enableToggle,
  };
}
