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
  'packages/ui-components/src/theme/c6-tokens.css',
  'packages/ui-components/src/web-components/theme-figma.css',
  'apps/admin-ui-bootstrap/src/splash.css',
  'apps/admin-ui-bootstrap/src/index.css',
  'packages/ui-shared/src/index.css',
]);

const CSS_RAW_COLOR = /#[0-9a-f]{3,8}\b|rgba?\(\s*\d/i;
const TS_RAW_COLOR = /(['"`])#[0-9a-f]{3,8}\1|rgba?\(\s*\d/i;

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
const TEST_DIR = ['packages', 'ui-components', 'src', 'theme', 'tests'];

function toRepoPath(globKey: string): string {
  const segments = [...TEST_DIR];
  for (const part of globKey.split('/')) {
    if (part === '..') segments.pop();
    else if (part !== '.') segments.push(part);
  }
  return segments.join('/');
}

function hasRawColor(file: string, source: string): boolean {
  const pattern = file.endsWith('.css') ? CSS_RAW_COLOR : TS_RAW_COLOR;
  return source.split('\n').some((line) => pattern.test(line));
}

function filesWithRawColors(): Array<string> {
  return Object.entries(SOURCES)
    .map(([key, source]) => ({ file: toRepoPath(key), source }))
    .filter(({ file }) => !EXEMPT_FILES.has(file))
    .filter(({ file, source }) => hasRawColor(file, source))
    .map(({ file }) => file)
    .sort();
}

describe('raw colour guard', () => {
  it('no raw colours outside the token sources', () => {
    expect(filesWithRawColors()).toEqual([]);
  });
});
