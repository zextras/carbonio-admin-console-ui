import { Page, Locator, expect } from '@playwright/test';
import { BaseAdminPage } from '../../Pages/BaseAdminPage';

export class PostscreenTuning extends BaseAdminPage {
  constructor(page: Page) {
    super(page);
  }

  Containers = {
    DropdownContainer: this.page.getByRole('listbox'),
  };

  Elements = {
    Title: this.page.getByRole('heading', {name: 'Postscreen Tuning', exact: true, level: 2}),
    BlacklistingTitle: this.page.getByRole('heading', {name: 'Blacklisting', exact: true, level: 3}),
    DNSBlacklistingTitle: this.page.getByRole('heading', {name: 'DNS Blacklisting', exact: true, level: 3}),
    TuningTitle: this.page.getByRole('heading', {name: 'Tuning', exact: true, level: 3}),
    GreylistingInfoBanner: this.page.locator('"This is a form of greylisting, so you need to disable other forms of greylisting."'),
  };

  Buttons = {
    CloseInfoBanner: this.page.getByRole('button', {name: 'Close', exact: true}),
  };

  Inputs = {
    AccessListPath: this.page.getByRole('textbox', {name: 'Access List Path', exact: true}),
    DNSBlacklistSites: this.page.getByRole('textbox', {name: 'DNS Blacklist Sites', exact: true}),
    DNSBlacklistThreshold: this.page.getByRole('textbox', {name: 'DNS Blacklist Threshold (value)', exact: true}),
    DNSBlacklistWhitelistThreshold: this.page.getByRole('textbox', {name: 'DNS Blacklist Whitelist Threshold (value)', exact: true}),
    DNSBlacklistMinTimeToLive: this.page.getByRole('textbox', {name: 'DNS Blacklist Min Time to Live (value)', exact: true}),
    DNSBlacklistMaxTimeToLive: this.page.getByRole('textbox', {name: 'DNS Blacklist Max Time to Live (value)', exact: true}),
    DNSBlacklistTimeToLive: this.page.getByRole('textbox', {name: 'DNS Blacklist Time to Live (value)', exact: true}),
    // Accessibility gap: the three "Command Time to Live (value)" inputs, the three "Action" and the six "Interval"
    // selects have the same names and no named section to scope them (carbonio-admin-console-ui
    // apps/admin-ui-mta/src/views/mta/post-screen-tuning/sections/tuning-section.tsx:78-253, dns-blacklisting-section.tsx:164-242).
    BareNewlineCommandTimeToLive: this.page.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true}).nth(0),
    NonSMTPCommandTimeToLive: this.page.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true}).nth(1),
    PipeliningCommandTimeToLive: this.page.getByRole('textbox', {name: 'Command Time to Live (value)', exact: true}).nth(2),
  };

  Dropdowns = {
    BlacklistAction: this.dropdown('Blacklist Action'),
    DNSBlacklistAction: this.dropdown('DNS Blacklist Action'),
    MinTimeToLiveInterval: this.dropdown('Interval', 0),
    MaxTimeToLiveInterval: this.dropdown('Interval', 1),
    TimeToLiveInterval: this.dropdown('Interval', 2),
    BareNewlineAction: this.dropdown('Action', 0),
    BareNewlineInterval: this.dropdown('Interval', 3),
    NonSMTPCommandAction: this.dropdown('Action', 1),
    NonSMTPCommandInterval: this.dropdown('Interval', 4),
    PipeliningAction: this.dropdown('Action', 2),
    PipeliningInterval: this.dropdown('Interval', 5),
  };

  Toggles = {
    BareNewline: this.page.getByRole('switch', {name: 'Bare Newline', exact: true}),
    NonSMTPCommand: this.page.getByRole('switch', {name: 'NonSMTP Command', exact: true}),
    Pipelining: this.page.getByRole('switch', {name: 'Pipelining', exact: true}),
  };

  private dropdown(label: string, index?: number): Locator {
    const select = this.page.getByRole('button', {name: label, exact: true});
    return index === undefined ? select : select.nth(index);
  }

  // The Select trigger button shows the selected value as its text.
  dropdownValue(dropdown: Locator): Locator {
    return dropdown;
  }

  async checkSectionTitlesVisibility() {
    await expect.soft(this.Elements.BlacklistingTitle, '"Blacklisting" section title should be visible').toBeVisible();
    await expect.soft(this.Elements.DNSBlacklistingTitle, '"DNS Blacklisting" section title should be visible').toBeVisible();
    await expect.soft(this.Elements.TuningTitle, '"Tuning" section title should be visible').toBeVisible();
  }

  async checkDefaultInputValues() {
    await expect.soft(this.Inputs.AccessListPath, '"Access List Path" should be "permit_mynetworks"').toHaveValue('permit_mynetworks');
    await expect.soft(this.Inputs.DNSBlacklistThreshold, '"DNS Blacklist Threshold" should be "1"').toHaveValue('1');
    await expect.soft(this.Inputs.DNSBlacklistWhitelistThreshold, '"DNS Blacklist Whitelist Threshold" should be "0"').toHaveValue('0');
    await expect.soft(this.Inputs.DNSBlacklistMinTimeToLive, '"DNS Blacklist Min Time to Live" should be "60"').toHaveValue('60');
    await expect.soft(this.Inputs.DNSBlacklistMaxTimeToLive, '"DNS Blacklist Max Time to Live" should be "1"').toHaveValue('1');
    await expect.soft(this.Inputs.DNSBlacklistTimeToLive, '"DNS Blacklist Time to Live" should be "1"').toHaveValue('1');
    await expect.soft(this.Inputs.BareNewlineCommandTimeToLive, 'Bare Newline "Command Time to Live" should be "30"').toHaveValue('30');
    await expect.soft(this.Inputs.NonSMTPCommandTimeToLive, 'NonSMTP Command "Command Time to Live" should be "30"').toHaveValue('30');
    await expect.soft(this.Inputs.PipeliningCommandTimeToLive, 'Pipelining "Command Time to Live" should be "30"').toHaveValue('30');
    await expect.soft(this.Inputs.DNSBlacklistSites, '"DNS Blacklist Sites" input should be empty').toBeEmpty();
  }

  async checkDefaultDropdownValues() {
    await expect.soft(this.dropdownValue(this.Dropdowns.BlacklistAction), '"Blacklist Action" should be "Ignore"').toHaveText('Ignore');
    await expect.soft(this.dropdownValue(this.Dropdowns.DNSBlacklistAction), '"DNS Blacklist Action" should be "Ignore"').toHaveText('Ignore');
    await expect.soft(this.dropdownValue(this.Dropdowns.MinTimeToLiveInterval), 'Min Time to Live interval should be "Seconds"').toHaveText('Seconds');
    await expect.soft(this.dropdownValue(this.Dropdowns.MaxTimeToLiveInterval), 'Max Time to Live interval should be "Hours"').toHaveText('Hours');
    await expect.soft(this.dropdownValue(this.Dropdowns.TimeToLiveInterval), 'Time to Live interval should be "Hours"').toHaveText('Hours');
    await expect.soft(this.dropdownValue(this.Dropdowns.BareNewlineAction), 'Bare Newline action should be "Ignore"').toHaveText('Ignore');
    await expect.soft(this.dropdownValue(this.Dropdowns.NonSMTPCommandAction), 'NonSMTP Command action should be "Drop"').toHaveText('Drop');
    await expect.soft(this.dropdownValue(this.Dropdowns.PipeliningAction), 'Pipelining action should be "Enforce"').toHaveText('Enforce');
    await expect.soft(this.dropdownValue(this.Dropdowns.BareNewlineInterval), 'Bare Newline interval should be "Days"').toHaveText('Days');
    await expect.soft(this.dropdownValue(this.Dropdowns.NonSMTPCommandInterval), 'NonSMTP Command interval should be "Days"').toHaveText('Days');
    await expect.soft(this.dropdownValue(this.Dropdowns.PipeliningInterval), 'Pipelining interval should be "Days"').toHaveText('Days');
  }

  async checkDropdownListsOpen() {
    for (const [name, dropdown] of Object.entries(this.Dropdowns)) {
      await dropdown.click();
      await expect.soft(this.Containers.DropdownContainer, `Dropdown list should be visible for ${name}`).toBeVisible();
      await this.page.keyboard.press('Escape');
      await expect(this.Containers.DropdownContainer, `Dropdown list should be closed for ${name}`).toBeHidden();
    }
  }

  async checkDefaultToggleStates() {
    for (const [name, toggle] of Object.entries(this.Toggles)) {
      await expect.soft(toggle, `"${name}" toggle should be disabled by default`).not.toBeChecked();
    }
  }

  async checkTogglesSwitching() {
    for (const [name, toggle] of Object.entries(this.Toggles)) {
      await toggle.click();
      await expect.soft(toggle, `"${name}" toggle should be enabled after click`).toBeChecked();
      await toggle.click();
      await expect.soft(toggle, `"${name}" toggle should be disabled after second click`).not.toBeChecked();
    }
  }
}
