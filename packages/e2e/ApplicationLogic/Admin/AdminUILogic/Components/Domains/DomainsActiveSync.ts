import {type Locator, type Page, expect} from '@playwright/test';

export function domainsActiveSync(page: Page) {
  const title = page.locator('text="ActiveSync"').nth(2);
  const mobileDosProtectionTitle = page.locator('text="Mobile DOS Protection"');

  const restartJailButton = page.locator('button', { hasText: 'Restart Jail' });
  const purgeActiveSyncButton = page.locator('button', { hasText: 'Purge ActiveSync' });

  const enableMobileDosProtectionServiceSwitch = page.getByRole('switch', {name: 'Enable the Mobile DOS Protection Service'});

  const jailDurationMsInput = page.getByRole('spinbutton', {name: 'Jail Duration (ms)', exact: true});
  const maxNumberOfRequestsAllowedInput = page.getByRole('spinbutton', {name: 'Maximum number of Requests Allowed', exact: true});
  const timeWindowForAllowedRequestsMsInput = page.getByRole('spinbutton', {name: 'Time Window for Allowed Requests (ms)', exact: true});

  async function expectToggleDisabled(toggle: Locator) {
    await expect.soft(toggle).not.toBeChecked();
  }

  async function checkInputsNotEmpty() {
    await expect.soft(jailDurationMsInput).not.toBeEmpty();
    await expect.soft(maxNumberOfRequestsAllowedInput).not.toBeEmpty();
    await expect.soft(timeWindowForAllowedRequestsMsInput).not.toBeEmpty();
  }

  return {
    title,
    mobileDosProtectionTitle,
    restartJailButton,
    purgeActiveSyncButton,
    enableMobileDosProtectionServiceSwitch,
    expectToggleDisabled,
    checkInputsNotEmpty,
  };
}
