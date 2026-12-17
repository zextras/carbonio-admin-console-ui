/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import c6Css from '../c6-tokens.css?raw';
import themeCss from '../theme.css?raw';

/**
 * Drift test for the dark-mode tokens.
 * - Light halves of theme.css must not change (LIGHT_TOKENS is today's snapshot).
 * - Dark halves come from the designers' C6 palette (c6-tokens.css) or, where C6 has no
 *   matching role, from scripts/dark-mode/c6-derive-states.ts (hex literals below).
 */

type C6Ref = { c6: string };
type DarkValue = string | C6Ref;

function c6(name: string): C6Ref {
  return { c6: name };
}

function isC6Ref(value: DarkValue): value is C6Ref {
  return typeof value !== 'string';
}

function stripComments(css: string): string {
  return css.replaceAll(/\/\*[\s\S]*?\*\//g, '');
}

function parseDeclarations(css: string): Record<string, string> {
  const declarations: Record<string, string> = {};
  for (const match of stripComments(css).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    declarations[match[1]] = match[2].trim();
  }
  return declarations;
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replaceAll(/\s+/g, ' ');
}

const DARK_BLOCK_START = stripComments(c6Css).search(/:root\[data-theme=["']dark["']\]/);
const C6_LIGHT = parseDeclarations(stripComments(c6Css).slice(0, DARK_BLOCK_START));
const C6_DARK = parseDeclarations(stripComments(c6Css).slice(DARK_BLOCK_START));
const THEME = parseDeclarations(themeCss);

function resolveDark(value: DarkValue): string | undefined {
  return isC6Ref(value) ? C6_DARK[value.c6] : value;
}

/** Today's light values: dark mode must not change light mode. */
const LIGHT_TOKENS: Record<string, string> = {
  '--color-primary-regular': '#2b73d2',
  '--color-primary-hover': '#225ca8',
  '--color-primary-active': '#1e5092',
  '--color-primary-focus': '#225ca8',
  '--color-primary-disabled': '#aac8ee',
  '--color-primary-highlight': '#d5e3f6',
  '--color-secondary-regular': '#828282',
  '--color-secondary-hover': '#696969',
  '--color-secondary-active': '#5c5c5c',
  '--color-secondary-focus': '#696969',
  '--color-secondary-disabled': '#cccccc',
  '--color-header-regular': '#cfd5dc',
  '--color-header-hover': '#b1bbc6',
  '--color-header-active': '#a3aebc',
  '--color-header-focus': '#b1bbc6',
  '--color-header-disabled': '#cfd5dc',
  '--color-gray0-regular': '#414141',
  '--color-gray0-hover': '#282828',
  '--color-gray0-active': '#1b1b1b',
  '--color-gray0-focus': '#282828',
  '--color-gray0-disabled': '#cccccc',
  '--color-gray1-regular': '#5c5c5c',
  '--color-gray1-hover': '#696969',
  '--color-gray1-active': '#5c5c5c',
  '--color-gray1-focus': '#696969',
  '--color-gray1-disabled': '#cccccc',
  '--color-gray2-regular': '#cfd5dc',
  '--color-gray2-hover': '#b1bbc6',
  '--color-gray2-active': '#a3aebc',
  '--color-gray2-focus': '#b1bbc6',
  '--color-gray2-disabled': '#cfd5dc',
  '--color-gray3-regular': '#e6e9ed',
  '--color-gray3-hover': '#c8cfd8',
  '--color-gray3-active': '#bac2cd',
  '--color-gray3-focus': '#c8cfd8',
  '--color-gray3-disabled': '#e6e9ed',
  '--color-gray4-regular': '#eeeff3',
  '--color-gray4-hover': '#d0d3de',
  '--color-gray4-active': '#c1c5d3',
  '--color-gray4-focus': '#d0d3de',
  '--color-gray4-disabled': '#eeeff3',
  '--color-gray5-regular': '#f5f6f8',
  '--color-gray5-hover': '#d7dbe3',
  '--color-gray5-active': '#c8ced9',
  '--color-gray5-focus': '#d7dbe3',
  '--color-gray5-disabled': '#f5f6f8',
  '--color-gray6-regular': '#ffffff',
  '--color-gray6-hover': '#e6e6e6',
  '--color-gray6-active': '#d9d9d9',
  '--color-gray6-focus': '#e6e6e6',
  '--color-gray6-disabled': '#ffffff',
  '--color-warning-regular': '#ffc107',
  '--color-warning-hover': '#d39e00',
  '--color-warning-active': '#ba8b00',
  '--color-warning-focus': '#d39e00',
  '--color-warning-disabled': '#ffe699',
  '--color-error-regular': '#d74942',
  '--color-error-hover': '#be3028',
  '--color-error-active': '#a92a24',
  '--color-error-focus': '#be3028',
  '--color-error-disabled': '#edaeab',
  '--color-success-regular': '#8bc34a',
  '--color-success-hover': '#71a436',
  '--color-success-active': '#639030',
  '--color-success-focus': '#71a436',
  '--color-success-disabled': '#cee6b2',
  '--color-info-regular': '#2196d3',
  '--color-info-hover': '#1a75a7',
  '--color-info-active': '#176691',
  '--color-info-focus': '#1a75a7',
  '--color-info-disabled': '#a7d7f1',
  '--color-text-regular': '#333333',
  '--color-text-hover': '#1a1a1a',
  '--color-text-active': '#0d0d0d',
  '--color-text-focus': '#1a1a1a',
  '--color-text-disabled': '#cccccc',
  '--color-success-banner': '#e0f9c3',
  '--color-warning-banner': '#fff7de',
  '--color-info-banner': '#d3ebf8',
  '--color-error-banner': '#f6d6d5',
  '--color-transparent-hover': 'rgba(0, 0, 0, 0.05)',
  '--color-transparent-active': 'rgba(0, 0, 0, 0.1)',
  '--color-transparent-focus': 'rgba(0, 0, 0, 0.05)',
  '--color-highlight-regular': '#d5e3f6',
  '--color-highlight-hover': '#abc6ed',
  '--color-highlight-active': '#96b8e9',
  '--color-highlight-focus': '#abc6ed',
  '--color-highlight-disabled': '#d5e3f6',
  '--color-on-accent-regular': '#ffffff',
  // on-accent / on-status states equal gray6's, which these foregrounds replace.
  '--color-on-accent-hover': '#e6e6e6',
  '--color-on-accent-active': '#d9d9d9',
  '--color-on-accent-focus': '#e6e6e6',
  '--color-on-accent-disabled': '#ffffff',
  '--color-on-status-regular': '#ffffff',
  '--color-on-status-hover': '#e6e6e6',
  '--color-on-status-active': '#d9d9d9',
  '--color-on-status-focus': '#e6e6e6',
  '--color-on-status-disabled': '#ffffff',
  '--color-primary-text-regular': '#2b73d2',
  // Same states as primary so light ghost/outlined labels are unchanged.
  '--color-primary-text-hover': '#225ca8',
  '--color-primary-text-active': '#1e5092',
  '--color-primary-text-focus': '#225ca8',
  '--color-primary-text-disabled': '#aac8ee',
  '--color-success-text-regular': '#1f7a34',
  '--color-error-text-regular': '#b3261e',
  '--tag-low-text': '#3c4042',
  '--tag-low-bg': '#f4f4f4',
  '--tag-moderate-text': '#116fa1',
  '--tag-moderate-bg': '#def3ff',
  '--tag-high-text': '#995f1f',
  '--tag-high-bg': '#fffaf5',
  '--tag-over-bg': '#fff2f1',
  '--trial-box-color': '#c97f00',
  '--trial-box-bg': '#fff7ed',
  '--trial-box-text': '#bd6400',
  '--breadcrumb-bar-border': '#e2e6ec',
};

/** Dark values: C6 roles where one exists, derived hex otherwise (see c6-derive-states.ts). */
const DARK_TOKENS: Record<string, DarkValue> = {
  '--color-primary-regular': c6('--c6-brand'),
  '--color-primary-hover': c6('--c6-brand-hover'),
  '--color-primary-active': c6('--c6-brand-pressed'),
  '--color-primary-focus': c6('--c6-brand-hover'),
  '--color-primary-disabled': '#224067',
  '--color-primary-highlight': c6('--c6-brand-subtle'),
  '--color-secondary-regular': c6('--c6-text-2'),
  '--color-secondary-hover': '#B6BCC2',
  '--color-secondary-active': '#BFC4C9',
  '--color-secondary-focus': '#B6BCC2',
  '--color-secondary-disabled': c6('--c6-text-disabled'),
  '--color-header-regular': c6('--c6-subtle'),
  '--color-header-hover': '#3B3F42',
  '--color-header-active': '#44474B',
  '--color-header-focus': '#3B3F42',
  '--color-header-disabled': c6('--c6-subtle'),
  '--color-gray0-regular': c6('--c6-text'),
  '--color-gray0-hover': '#EBEDF0',
  '--color-gray0-active': '#EEEFF2',
  '--color-gray0-focus': '#EBEDF0',
  '--color-gray0-disabled': c6('--c6-text-disabled'),
  '--color-gray1-regular': c6('--c6-text-2'),
  '--color-gray1-hover': '#B6BCC2',
  '--color-gray1-active': '#BFC4C9',
  '--color-gray1-focus': '#B6BCC2',
  '--color-gray1-disabled': c6('--c6-text-disabled'),
  '--color-gray2-regular': '#474D53',
  '--color-gray2-hover': '#565B61',
  '--color-gray2-active': '#5D6268',
  '--color-gray2-focus': '#565B61',
  '--color-gray2-disabled': '#474D53',
  '--color-gray3-regular': c6('--c6-border-subtle'),
  '--color-gray3-hover': '#43484D',
  '--color-gray3-active': '#4B5054',
  '--color-gray3-focus': '#43484D',
  '--color-gray3-disabled': c6('--c6-border-subtle'),
  '--color-gray4-regular': c6('--c6-subtle'),
  '--color-gray4-hover': '#3B3F42',
  '--color-gray4-active': '#44474B',
  '--color-gray4-focus': '#3B3F42',
  '--color-gray4-disabled': c6('--c6-subtle'),
  '--color-gray5-regular': c6('--c6-canvas'),
  '--color-gray5-hover': '#292A2C',
  '--color-gray5-active': '#323435',
  '--color-gray5-focus': '#292A2C',
  '--color-gray5-disabled': c6('--c6-canvas'),
  '--color-gray6-regular': c6('--c6-surface'),
  '--color-gray6-hover': '#303336',
  '--color-gray6-active': '#393C3E',
  '--color-gray6-focus': '#303336',
  '--color-gray6-disabled': c6('--c6-surface'),
  '--color-warning-regular': c6('--c6-warning'),
  '--color-warning-hover': '#D5AA45',
  '--color-warning-active': '#C29A3E',
  '--color-warning-focus': '#D5AA45',
  '--color-warning-disabled': '#736135',
  '--color-error-regular': c6('--c6-error'),
  '--color-error-hover': '#E05E57',
  '--color-error-active': '#CC564F',
  '--color-error-focus': '#E05E57',
  '--color-error-disabled': '#783F3D',
  '--color-success-regular': c6('--c6-success'),
  '--color-success-hover': '#62B77E',
  '--color-success-active': '#59A672',
  '--color-success-focus': '#62B77E',
  '--color-success-disabled': '#3E674F',
  '--color-info-regular': c6('--c6-info'),
  '--color-info-hover': '#5FABD3',
  '--color-info-active': '#569BC0',
  '--color-info-focus': '#5FABD3',
  '--color-info-disabled': '#3D6176',
  '--color-text-regular': c6('--c6-text'),
  '--color-text-hover': '#EBEDF0',
  '--color-text-active': '#EEEFF2',
  '--color-text-focus': '#EBEDF0',
  '--color-text-disabled': c6('--c6-text-disabled'),
  '--color-success-banner': c6('--c6-success-bg'),
  '--color-warning-banner': c6('--c6-warning-bg'),
  '--color-info-banner': c6('--c6-info-bg'),
  '--color-error-banner': c6('--c6-error-bg'),
  '--color-transparent-hover': c6('--c6-hover'),
  '--color-transparent-active': c6('--c6-press'),
  '--color-transparent-focus': c6('--c6-hover'),
  '--color-highlight-regular': c6('--c6-brand-subtle'),
  '--color-highlight-hover': c6('--c6-brand-subtle-hover'),
  '--color-highlight-active': '#364F76',
  '--color-highlight-focus': c6('--c6-brand-subtle-hover'),
  '--color-highlight-disabled': c6('--c6-brand-subtle'),
  '--color-on-accent-regular': c6('--c6-on-emphasis'),
  // Same dimming as light on hover/press; disabled matches C6 text-disabled.
  '--color-on-accent-hover': '#e6e6e6',
  '--color-on-accent-active': '#d9d9d9',
  '--color-on-accent-focus': '#e6e6e6',
  '--color-on-accent-disabled': c6('--c6-text-disabled'),
  // C6's white on-emphasis fails contrast on dark status fills; dark ink (= surface) passes.
  '--color-on-status-regular': c6('--c6-surface'),
  // Dark ink follows gray6's dark states (C6 surface + hover/press overlays).
  '--color-on-status-hover': '#303336',
  '--color-on-status-active': '#393C3E',
  '--color-on-status-focus': '#303336',
  '--color-on-status-disabled': c6('--c6-surface'),
  '--color-primary-text-regular': c6('--c6-brand-text'),
  // Derived with the ink model (c6-derive-states.ts): +15% / +25% white.
  '--color-primary-text-hover': '#92BCF7',
  '--color-primary-text-active': '#9FC4F8',
  '--color-primary-text-focus': '#92BCF7',
  '--color-primary-text-disabled': c6('--c6-text-disabled'),
  '--color-success-text-regular': c6('--c6-ok-text'),
  '--color-error-text-regular': c6('--c6-error-text'),
  '--tag-low-text': c6('--c6-text-2'),
  '--tag-low-bg': c6('--c6-subtle'),
  '--tag-moderate-text': c6('--c6-info'),
  '--tag-moderate-bg': c6('--c6-info-bg'),
  '--tag-high-text': c6('--c6-warning'),
  '--tag-high-bg': c6('--c6-warning-bg'),
  '--tag-over-bg': c6('--c6-error-bg'),
  '--trial-box-color': c6('--c6-warning'),
  '--trial-box-bg': c6('--c6-warning-bg'),
  '--trial-box-text': c6('--c6-warning'),
  '--breadcrumb-bar-border': c6('--c6-border-subtle'),
};

/** Single-valued on purpose: literal colour names, fully transparent, and avatar colours. */
const SINGLE_VALUED = new Set([
  '--color-currentColor',
  '--color-black',
  '--color-white',
  '--color-transparent',
  '--color-transparent-disabled',
]);

describe('dark-mode theme tokens', () => {
  it('every C6 light role has a dark counterpart', () => {
    const missing = Object.keys(C6_LIGHT).filter((name) => !(name in C6_DARK));
    expect(missing).toEqual([]);
  });

  it('C6-sourced dark values still match c6-tokens.css', () => {
    const unresolved = Object.values(DARK_TOKENS)
      .filter(isC6Ref)
      .filter((ref) => C6_DARK[ref.c6] === undefined)
      .map((ref) => ref.c6);
    expect(unresolved).toEqual([]);
  });

  it('theme.css token is light-dark(<today light>, <DARK_TOKENS value>)', () => {
    expect(Object.keys(DARK_TOKENS).sort()).toEqual(Object.keys(LIGHT_TOKENS).sort());
    const mismatches = Object.entries(DARK_TOKENS)
      .map(([name, dark]) => ({
        name,
        expected: normalize(`light-dark(${LIGHT_TOKENS[name]}, ${resolveDark(dark)})`),
        actual: THEME[name] === undefined ? undefined : normalize(THEME[name]),
      }))
      .filter(({ expected, actual }) => expected !== actual);
    expect(mismatches).toEqual([]);
  });

  it('every --color-* token in theme.css is a light-dark() pair', () => {
    const singleValued = Object.entries(THEME)
      .filter(([name]) => name.startsWith('--color-'))
      .filter(([name]) => !SINGLE_VALUED.has(name) && !name.startsWith('--color-avatar-'))
      .filter(([, value]) => !normalize(value).startsWith('light-dark('))
      .map(([name]) => name);
    expect(singleValued).toEqual([]);
  });
});
