import {type Locator, type Page, expect} from '@playwright/test';

export function domainsActiveSync(page: Page) {
  const title = page.getByRole('heading', {name: 'ActiveSync', exact: true});
  const mobileDosProtectionTitle = page.getByRole('heading', {name: 'Mobile DOS Protection', exact: true});

  const restartJailButton = page.getByRole('button', {name: 'Restart Jail', exact: true});
  const purgeActiveSyncButton = page.getByRole('button', {name: 'Purge ActiveSync', exact: true});

  const enableMobileDosProtectionServiceSwitch = page.getByRole('switch', {name: 'Enable the Mobile DOS Protection Service', exact: true});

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
