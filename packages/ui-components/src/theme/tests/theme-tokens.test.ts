/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { contrastRatio, DARK_RULES, deriveDark, TEXT_CONTRAST, themeValue } from '../dark-palette';
import themeCss from '../theme.css?raw';

/**
 * Drift test for the dark-mode tokens.
 * - Light halves of theme.css must not change (LIGHT_TOKENS is today's snapshot).
 * - Dark halves must be what dark-palette.ts derives from those light values
 *   (regenerate with `pnpm exec tsx scripts/dark-mode/derive-dark.ts --write`).
 */

function stripComments(css: string): string {
  return css.replaceAll(/\/\*[\s\S]*?\*\//g, '');
}

function parseDeclarations(css: string): Readonly<Record<string, string>> {
  return Object.fromEntries(
    Array.from(stripComments(css).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g), ([, name, value]) => [
      name,
      value.trim(),
    ]),
  );
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replaceAll(/\s+/g, ' ');
}

const THEME = parseDeclarations(themeCss);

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

/** Single-valued on purpose: literal colour names, fully transparent, and avatar colours. */
const SINGLE_VALUED = new Set([
  '--color-currentColor',
  '--color-black',
  '--color-white',
  '--color-transparent',
  '--color-transparent-disabled',
]);

describe('dark-mode theme tokens', () => {
  it('every light token has a dark rule', () => {
    expect(Object.keys(DARK_RULES).toSorted()).toEqual(Object.keys(LIGHT_TOKENS).toSorted());
  });

  it("theme.css holds today's light value and the derived dark value", () => {
    const mismatches = Object.keys(LIGHT_TOKENS)
      .map((name) => ({
        name,
        expected: normalize(themeValue(LIGHT_TOKENS, name)),
        actual: THEME[name] === undefined ? undefined : normalize(THEME[name]),
      }))
      .filter(({ expected, actual }) => expected !== actual);
    expect(mismatches).toEqual([]);
  });

  it('accent-as-text roles reach 4.5:1 on every dark background they sit on', () => {
    const failures = Object.entries(DARK_RULES).flatMap(([name, rule]) =>
      rule.kind === 'text'
        ? rule.on
            .map((background) => ({
              name,
              background,
              ratio: contrastRatio(
                deriveDark(LIGHT_TOKENS, name),
                deriveDark(LIGHT_TOKENS, background),
              ),
            }))
            .filter(({ ratio }) => ratio < TEXT_CONTRAST)
        : [],
    );
    expect(failures).toEqual([]);
  });

  it('every --color-* token in theme.css is a light-dark() pair unless shared by design', () => {
    const singleValued = Object.entries(THEME)
      .filter(([name]) => name.startsWith('--color-'))
      .filter(([name]) => !SINGLE_VALUED.has(name) && !name.startsWith('--color-avatar-'))
      .filter(([name]) => DARK_RULES[name]?.kind !== 'same')
      .filter(([, value]) => !normalize(value).startsWith('light-dark('))
      .map(([name]) => name);
    expect(singleValued).toEqual([]);
  });
});
