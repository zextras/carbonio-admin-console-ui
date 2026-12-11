import {type Locator, type Page, expect} from '@playwright/test';

export function postscreenTuning(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const title = page.getByRole('heading', {name: 'Postscreen Tuning', exact: true, level: 2});
  const blacklistingTitle = page.getByRole('heading', {name: 'Blacklisting', exact: true, level: 3});
  const dnsBlacklistingTitle = page.getByRole('heading', {name: 'DNS Blacklisting', exact: true, level: 3});
  const tuningTitle = page.getByRole('heading', {name: 'Tuning', exact: true, level: 3});
  const greylistingInfoBanner = page.locator('"This is a form of greylisting, so you need to disable other forms of greylisting."');

  const closeInfoBannerButton = page.getByRole('button', {name: 'Close', exact: true});

  const accessListPathInput = page.getByRole('textbox', {name: 'Access List Path', exact: true});
  const dnsBlacklistSitesInput = page.getByRole('textbox', {name: 'DNS Blacklist Sites', exact: true});
  const dnsBlacklistThresholdInput = page.getByRole('textbox', {name: 'DNS Blacklist Threshold (value)', exact: true});
  const dnsBlacklistWhitelistThresholdInput = page.getByRole('textbox', {name: 'DNS Blacklist Whitelist Threshold (value)', exact: true});
  const dnsBlacklistMinTimeToLiveInput = page.getByRole('textbox', {name: 'DNS Blacklist Min Time to Live (value)', exact: true});
  const dnsBlacklistMaxTimeToLiveInput = page.getByRole('textbox', {name: 'DNS Blacklist Max Time to Live (value)', exact: true});
  const dnsBlacklistTimeToLiveInput = page.getByRole('textbox', {name: 'DNS Blacklist Time to Live (value)', exact: true});
  // Accessibility gap: the three "Command Time to Live (value)" inputs, the three "Action" and the six "Interval"
  // selects have the same names and no named section to scope them (carbonio-admin-console-ui
  // apps/admin-ui-mta/src/views/mta/post-screen-tuning/sections/tuning-section.tsx:78-253, dns-blacklisting-section.tsx:164-242).
  const bareNewlineCommandTimeToLiveInput = page.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true}).nth(0);
  const nonSmtpCommandTimeToLiveInput = page.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true}).nth(1);
  const pipeliningCommandTimeToLiveInput = page.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true}).nth(2);

  const blacklistActionDropdown = dropdown('Blacklist Action');
  const dnsBlacklistActionDropdown = dropdown('DNS Blacklist Action');
  const minTimeToLiveIntervalDropdown = dropdown('Interval', 0);
  const maxTimeToLiveIntervalDropdown = dropdown('Interval', 1);
  const timeToLiveIntervalDropdown = dropdown('Interval', 2);
  const bareNewlineActionDropdown = dropdown('Action', 0);
  const bareNewlineIntervalDropdown = dropdown('Interval', 3);
  const nonSmtpCommandActionDropdown = dropdown('Action', 1);
  const nonSmtpCommandIntervalDropdown = dropdown('Interval', 4);
  const pipeliningActionDropdown = dropdown('Action', 2);
  const pipeliningIntervalDropdown = dropdown('Interval', 5);

  const bareNewlineSwitch = page.getByRole('switch', {name: 'Bare Newline', exact: true});
  const nonSmtpCommandSwitch = page.getByRole('switch', {name: 'NonSMTP Command', exact: true});
  const pipeliningSwitch = page.getByRole('switch', {name: 'Pipelining', exact: true});

  function dropdown(label: string, index?: number): Locator {
    const select = page.getByRole('button', {name: label, exact: true});
    return index === undefined ? select : select.nth(index);
  }

  // The Select trigger button shows the selected value as its text.
  function dropdownValue(dropdown: Locator): Locator {
    return dropdown;
  }

  async function checkSectionTitlesVisibility() {
    await expect.soft(blacklistingTitle, '"Blacklisting" section title should be visible').toBeVisible();
    await expect.soft(dnsBlacklistingTitle, '"DNS Blacklisting" section title should be visible').toBeVisible();
    await expect.soft(tuningTitle, '"Tuning" section title should be visible').toBeVisible();
  }

  async function checkDefaultInputValues() {
    await expect.soft(accessListPathInput, '"Access List Path" should be "permit_mynetworks"').toHaveValue('permit_mynetworks');
    await expect.soft(dnsBlacklistThresholdInput, '"DNS Blacklist Threshold" should be "1"').toHaveValue('1');
    await expect.soft(dnsBlacklistWhitelistThresholdInput, '"DNS Blacklist Whitelist Threshold" should be "0"').toHaveValue('0');
    await expect.soft(dnsBlacklistMinTimeToLiveInput, '"DNS Blacklist Min Time to Live" should be "60"').toHaveValue('60');
    await expect.soft(dnsBlacklistMaxTimeToLiveInput, '"DNS Blacklist Max Time to Live" should be "1"').toHaveValue('1');
    await expect.soft(dnsBlacklistTimeToLiveInput, '"DNS Blacklist Time to Live" should be "1"').toHaveValue('1');
    await expect.soft(bareNewlineCommandTimeToLiveInput, 'Bare Newline "Command Time to Live" should be "30"').toHaveValue('30');
    await expect.soft(nonSmtpCommandTimeToLiveInput, 'NonSMTP Command "Command Time to Live" should be "30"').toHaveValue('30');
    await expect.soft(pipeliningCommandTimeToLiveInput, 'Pipelining "Command Time to Live" should be "30"').toHaveValue('30');
    await expect.soft(dnsBlacklistSitesInput, '"DNS Blacklist Sites" input should be empty').toBeEmpty();
  }

  async function checkDefaultDropdownValues() {
    await expect.soft(dropdownValue(blacklistActionDropdown), '"Blacklist Action" should be "Ignore"').toHaveText('Ignore');
    await expect.soft(dropdownValue(dnsBlacklistActionDropdown), '"DNS Blacklist Action" should be "Ignore"').toHaveText('Ignore');
    await expect.soft(dropdownValue(minTimeToLiveIntervalDropdown), 'Min Time to Live interval should be "Seconds"').toHaveText('Seconds');
    await expect.soft(dropdownValue(maxTimeToLiveIntervalDropdown), 'Max Time to Live interval should be "Hours"').toHaveText('Hours');
    await expect.soft(dropdownValue(timeToLiveIntervalDropdown), 'Time to Live interval should be "Hours"').toHaveText('Hours');
    await expect.soft(dropdownValue(bareNewlineActionDropdown), 'Bare Newline action should be "Ignore"').toHaveText('Ignore');
    await expect.soft(dropdownValue(nonSmtpCommandActionDropdown), 'NonSMTP Command action should be "Drop"').toHaveText('Drop');
    await expect.soft(dropdownValue(pipeliningActionDropdown), 'Pipelining action should be "Enforce"').toHaveText('Enforce');
    await expect.soft(dropdownValue(bareNewlineIntervalDropdown), 'Bare Newline interval should be "Days"').toHaveText('Days');
    await expect.soft(dropdownValue(nonSmtpCommandIntervalDropdown), 'NonSMTP Command interval should be "Days"').toHaveText('Days');
    await expect.soft(dropdownValue(pipeliningIntervalDropdown), 'Pipelining interval should be "Days"').toHaveText('Days');
  }

  const dropdownEntries = [
    ['BlacklistAction', blacklistActionDropdown],
    ['DnsBlacklistAction', dnsBlacklistActionDropdown],
    ['MinTimeToLiveInterval', minTimeToLiveIntervalDropdown],
    ['MaxTimeToLiveInterval', maxTimeToLiveIntervalDropdown],
    ['TimeToLiveInterval', timeToLiveIntervalDropdown],
    ['BareNewlineAction', bareNewlineActionDropdown],
    ['BareNewlineInterval', bareNewlineIntervalDropdown],
    ['NonSMTPCommandAction', nonSmtpCommandActionDropdown],
    ['NonSMTPCommandInterval', nonSmtpCommandIntervalDropdown],
    ['PipeliningAction', pipeliningActionDropdown],
    ['PipeliningInterval', pipeliningIntervalDropdown],
  ] as const;

  const toggleEntries = [
    ['BareNewline', bareNewlineSwitch],
    ['NonSMTPCommand', nonSmtpCommandSwitch],
    ['Pipelining', pipeliningSwitch],
  ] as const;

  async function checkDropdownListsOpen() {
    for (const [name, dropdown] of dropdownEntries) {
      await dropdown.click();
      await expect.soft(dropdownContainer, `Dropdown list should be visible for ${name}`).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dropdownContainer, `Dropdown list should be closed for ${name}`).toBeHidden();
    }
  }

  async function checkDefaultToggleStates() {
    for (const [name, toggle] of toggleEntries) {
      await expect.soft(toggle, `"${name}" toggle should be disabled by default`).not.toBeChecked();
    }
  }

  return {
    title,
    greylistingInfoBanner,
    closeInfoBannerButton,
    checkSectionTitlesVisibility,
    checkDefaultInputValues,
    checkDefaultDropdownValues,
    checkDropdownListsOpen,
    checkDefaultToggleStates,
  };
}
