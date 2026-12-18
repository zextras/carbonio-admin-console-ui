import {type Locator, type Page, expect} from '@playwright/test';

export function postscreenTuning(page: Page) {
  const dropdownContainer = page.getByRole('listbox');

  const title = page.getByRole('heading', {name: 'Postscreen Tuning', exact: true, level: 2});
  const blacklistingTitle = page.getByRole('heading', {name: 'Blacklisting', exact: true, level: 3});
  const dnsBlacklistingTitle = page.getByRole('heading', {name: 'DNS Blacklisting', exact: true, level: 3});
  const tuningTitle = page.getByRole('heading', {name: 'Tuning', exact: true, level: 3});
  const greylistingInfoBanner = page.getByText('This is a form of greylisting, so you need to disable other forms of greylisting.', {exact: true});

  const closeInfoBannerButton = page.getByRole('button', {name: 'Close', exact: true});

  const accessListPathInput = page.getByRole('textbox', {name: 'Access List Path', exact: true});
  const dnsBlacklistSitesInput = page.getByRole('textbox', {name: 'DNS Blacklist Sites', exact: true});
  const dnsBlacklistThresholdInput = page.getByRole('textbox', {name: 'DNS Blacklist Threshold (value)', exact: true});
  const dnsBlacklistWhitelistThresholdInput = page.getByRole('textbox', {name: 'DNS Blacklist Whitelist Threshold (value)', exact: true});
  const dnsBlacklistMinTimeToLiveInput = page.getByRole('textbox', {name: 'DNS Blacklist Min Time to Live (value)', exact: true});
  const dnsBlacklistMaxTimeToLiveInput = page.getByRole('textbox', {name: 'DNS Blacklist Max Time to Live (value)', exact: true});
  const dnsBlacklistTimeToLiveInput = page.getByRole('textbox', {name: 'DNS Blacklist Time to Live (value)', exact: true});
  // The three Tuning blocks are groups named after their switch, and the three DNS Blacklist time to live
  // rows are groups named after their input: each holds its own "Command Time to Live (value)", "Action"
  // and "Interval" fields.
  const group = (name: string) => page.getByRole('group', {name, exact: true});
  const bareNewline = group('Bare Newline');
  const nonSmtpCommand = group('NonSMTP Command');
  const pipelining = group('Pipelining');
  const commandTimeToLive = (block: Locator) =>
    block.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true});
  const bareNewlineCommandTimeToLiveInput = commandTimeToLive(bareNewline);
  const nonSmtpCommandTimeToLiveInput = commandTimeToLive(nonSmtpCommand);
  const pipeliningCommandTimeToLiveInput = commandTimeToLive(pipelining);

  const blacklistActionDropdown = dropdown('Blacklist Action');
  const dnsBlacklistActionDropdown = dropdown('DNS Blacklist Action');
  const minTimeToLiveIntervalDropdown = dropdown('Interval', group('DNS Blacklist Min Time to Live (value)'));
  const maxTimeToLiveIntervalDropdown = dropdown('Interval', group('DNS Blacklist Max Time to Live (value)'));
  const timeToLiveIntervalDropdown = dropdown('Interval', group('DNS Blacklist Time to Live (value)'));
  const bareNewlineActionDropdown = dropdown('Action', bareNewline);
  const bareNewlineIntervalDropdown = dropdown('Interval', bareNewline);
  const nonSmtpCommandActionDropdown = dropdown('Action', nonSmtpCommand);
  const nonSmtpCommandIntervalDropdown = dropdown('Interval', nonSmtpCommand);
  const pipeliningActionDropdown = dropdown('Action', pipelining);
  const pipeliningIntervalDropdown = dropdown('Interval', pipelining);

  const bareNewlineSwitch = page.getByRole('switch', {name: 'Bare Newline', exact: true});
  const nonSmtpCommandSwitch = page.getByRole('switch', {name: 'NonSMTP Command', exact: true});
  const pipeliningSwitch = page.getByRole('switch', {name: 'Pipelining', exact: true});

  function dropdown(label: string, scope: Page | Locator = page): Locator {
    return scope.getByRole('button', {name: label, exact: true});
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
