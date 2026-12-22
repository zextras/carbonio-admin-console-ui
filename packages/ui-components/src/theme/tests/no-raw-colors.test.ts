/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/// <reference types="vite/client" />

/**
 * Raw-colour guard for dark mode: colours must come from theme tokens (theme.css), which carry
 * both a light and a dark value. A raw hex/rgb literal renders the same in both schemes.
 * Token sources (EXEMPT_FILES) are the only place raw colours may live.
 */

/** Token sources and pre-theme shell styles that legitimately hold raw colours. */
const EXEMPT_FILES = new Set([
  'packages/ui-components/src/theme/theme.css',
  'packages/ui-components/src/theme/dark-palette.ts',
  'packages/ui-components/src/web-components/theme-figma.css',
  'apps/admin-ui-bootstrap/src/splash.css',
  'apps/admin-ui-bootstrap/src/index.css',
  'packages/ui-shared/src/index.css',
  // Token-name mappings: they name --color-white/black without painting anything.
  'packages/ui-components/src/theme/tailwind-theme.css',
  'packages/ui-components/src/theme/theme.ts',
  // Colours that never reach the console UI: OTP email HTML (mail clients have no theme
  // tokens), the devtools console banner, and a hex shown as placeholder text.
  'apps/admin-ui-domains/src/views/manage/accounts/create-account/email-content.ts',
  'apps/admin-ui-bootstrap/src/apps/app-registry.ts',
  'apps/admin-ui-domains/src/constants.ts',
]);

/** Any hex or rgb()/rgba() literal, quoted or embedded in a longer string. */
const RAW_COLOR = /(?<![\w&/])#[0-9a-f]{3,8}(?![\w-])|rgba?\(\s*\d/i;
/**
 * `white`/`black` are tokens but single-valued: they never follow the colour scheme. As a
 * component colour prop/style value or a CSS value they paint the same in light and dark.
 */
const FIXED_NAMED_COLOR =
  /(?:color|background|bg|fill|stroke)\w*(?:=\{?|:\s*\{?)\s*['"`](?:white|black)['"`]|(?:^|[\s:(,])(?:white|black)\s*(?:[;!,)]|$)/i;
/** `var(--color-white|black)`, except `--color-black` mixed into a translucent shadow. */
const FIXED_COLOR_TOKEN = /var\(--color-(?:white|black)\)/;
const SHADOW_MIX = /color-mix\(in srgb, var\(--color-black\) \d+(?:\.\d+)?%, transparent\)/g;
/** SVG clip-path geometry: the fill is a mask, never painted. */
const CLIP_RECT = /<rect\b[^>]*\bfill="(?:white|black)"/;

function lineHasFixedColor(line: string): boolean {
  const withoutShadows = line.replaceAll(SHADOW_MIX, '');
  if (RAW_COLOR.test(line) || FIXED_COLOR_TOKEN.test(withoutShadows)) return true;
  return FIXED_NAMED_COLOR.test(line) && !CLIP_RECT.test(line);
}

/**
 * Every app/package source file as text, keyed by repo-relative path. Tests and type
 * declarations are excluded here; the glob is resolved at build time by Vite, so no Node APIs
 * are needed.
 */
const SOURCES = import.meta.glob<string>(
  [
    '../../../../../apps/*/src/**/*.{css,ts,tsx}',
    '../../../../*/src/**/*.{css,ts,tsx}',
    '!**/tests/**',
    '!**/mocks/**',
    '!**/api-mocks/**',
    '!**/*.test.{ts,tsx}',
    '!**/*.d.ts',
    '!../../../../e2e/**',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** This test file's directory, repo-relative: glob keys are relative to it. */
const TEST_DIR: ReadonlyArray<string> = ['packages', 'ui-components', 'src', 'theme', 'tests'];

function toRepoPath(globKey: string): string {
  return globKey
    .split('/')
    .filter((part) => part !== '.')
    .reduce(
      (segments, part) => (part === '..' ? segments.slice(0, -1) : [...segments, part]),
      TEST_DIR,
    )
    .join('/');
}

/** Comment-only lines (licence headers, JSDoc, CSS comments) carry no styling. */
const COMMENT_LINE = /^\s*(?:\/\/|\/\*|\*)/;

function rawColorHits(): Array<string> {
  return Object.entries(SOURCES)
    .map(([key, source]) => ({ file: toRepoPath(key), source }))
    .filter(({ file }) => !EXEMPT_FILES.has(file))
    .flatMap(({ file, source }) =>
      source
        .split('\n')
        .map((line, index) => ({ line, at: `${file}:${index + 1}` }))
        .filter(({ line }) => !COMMENT_LINE.test(line) && lineHasFixedColor(line))
        .map(({ line, at }) => `${at}: ${line.trim()}`),
    )
    .sort();
}

describe('raw colour guard', () => {
  it('no raw or scheme-fixed colours outside the token sources', () => {
    expect(rawColorHits()).toEqual([]);
  });
});
