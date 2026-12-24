/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Computes the dark half of every scheme-dependent token in theme.css from its light halves
 * (rules in packages/ui-components/src/theme/dark-palette.ts).
 *
 * Usage: pnpm exec tsx scripts/dark-mode/derive-dark.ts [--write]
 * Default prints `name  light  dark  contrast-on-surface`; --write rewrites theme.css in place.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  contrastRatio,
  DARK_RULES,
  deriveDark,
  type LightTokens,
  themeValue,
} from '../../packages/ui-components/src/theme/dark-palette';

const THEME_CSS = fileURLToPath(
  new URL('../../packages/ui-components/src/theme/theme.css', import.meta.url),
);
const DECLARATION = /(--[\w-]+)(\s*:\s*)([^;]+);/g;
const LIGHT_HALF = /^light-dark\(\s*(#[0-9a-f]{6}|rgba?\([^)]*\))\s*,/i;

function lightHalf(value: string): string {
  return LIGHT_HALF.exec(value.trim())?.[1] ?? value.trim();
}

function lightTokens(css: string): LightTokens {
  return Object.fromEntries(
    Array.from(css.matchAll(DECLARATION), ([, name, , value]) => [name, lightHalf(value)]),
  );
}

function rewrite(css: string, light: LightTokens): string {
  return css.replaceAll(DECLARATION, (declaration, name: string, separator: string) =>
    name in DARK_RULES ? `${name}${separator}${themeValue(light, name)};` : declaration,
  );
}

function reportLine(light: LightTokens, name: string): string {
  const dark = deriveDark(light, name);
  const surface = deriveDark(light, '--color-gray6-regular');
  const contrast = dark.startsWith('#') ? `${contrastRatio(dark, surface).toFixed(2)}:1` : '';
  return `${name.padEnd(32)} ${light[name].padEnd(22)} ${dark.padEnd(26)} ${contrast}`;
}

const CSS = readFileSync(THEME_CSS, 'utf8');
const LIGHT = lightTokens(CSS);

if (process.argv.includes('--write')) {
  writeFileSync(THEME_CSS, rewrite(CSS, LIGHT));
} else {
  const lines = Object.keys(DARK_RULES).map((name) => reportLine(LIGHT, name));
  process.stdout.write(`${lines.join('\n')}\n`);
}
