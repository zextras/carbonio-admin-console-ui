/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Prints WCAG contrast ratios for the C6 foreground/background pairs the admin panel uses.
 * Text needs 4.5:1, non-text (borders, focus rings, control fills) needs 3:1 (WCAG 1.4.3 / 1.4.11).
 *
 * Usage: pnpm exec tsx scripts/dark-mode/c6-contrast.ts [--strict]
 * With --strict the process exits 1 when any pair fails (the white-on-status pairs are
 * expected to fail in dark: they document why the `on-status` token exists).
 */

import { C6_DARK, C6_LIGHT, type C6Palette, type C6Role } from './c6-palette';
import { contrastRatio } from './color-math';

const TEXT = 4.5;
const NON_TEXT = 3;

/** A literal colour, or a C6 role resolved against the palette under test. */
type ColorRef = C6Role | `#${string}`;

type Pair = { foreground: ColorRef; background: ColorRef; minimum: number };

type PairResult = Pair & { ratio: number; passes: boolean };

const SHARED_PAIRS: Array<Pair> = [
  { foreground: 'text', background: 'surface', minimum: TEXT },
  { foreground: 'text', background: 'subtle', minimum: TEXT },
  { foreground: 'text2', background: 'surface', minimum: TEXT },
  { foreground: 'text2', background: 'canvas', minimum: TEXT },
  { foreground: 'text2', background: 'subtle', minimum: TEXT },
  { foreground: 'brandText', background: 'surface', minimum: TEXT },
  { foreground: 'brandText', background: 'brandSubtle', minimum: TEXT },
  { foreground: 'onEmphasis', background: 'brand', minimum: TEXT },
  { foreground: 'onEmphasis', background: 'brandHover', minimum: TEXT },
  { foreground: 'onEmphasis', background: 'error', minimum: TEXT },
  { foreground: 'onEmphasis', background: 'warning', minimum: TEXT },
  { foreground: 'onEmphasis', background: 'success', minimum: TEXT },
  { foreground: 'onEmphasis', background: 'info', minimum: TEXT },
  { foreground: 'error', background: 'errorBg', minimum: TEXT },
  { foreground: 'warning', background: 'warningBg', minimum: TEXT },
  { foreground: 'success', background: 'successBg', minimum: TEXT },
  { foreground: 'info', background: 'infoBg', minimum: TEXT },
  { foreground: 'errorText', background: 'surface', minimum: TEXT },
  { foreground: 'okText', background: 'surface', minimum: TEXT },
  { foreground: 'border', background: 'surface', minimum: NON_TEXT },
  { foreground: 'border', background: 'canvas', minimum: NON_TEXT },
  { foreground: 'borderFocus', background: 'surface', minimum: NON_TEXT },
];

/** Extra dark-only checks: brand as text, and the dark ink proposed for `on-status`. */
const DARK_ONLY_PAIRS: Array<Pair> = [
  { foreground: 'brand', background: 'surface', minimum: TEXT },
  { foreground: 'brand', background: 'surface', minimum: NON_TEXT },
  { foreground: 'surface', background: 'error', minimum: TEXT },
  { foreground: 'surface', background: 'warning', minimum: TEXT },
  { foreground: 'surface', background: 'success', minimum: TEXT },
  { foreground: 'surface', background: 'info', minimum: TEXT },
];

function resolve(ref: ColorRef, palette: C6Palette): string {
  return ref.startsWith('#') ? ref : palette[ref as C6Role];
}

function evaluate(pairs: Array<Pair>, palette: C6Palette): Array<PairResult> {
  return pairs.map((pair) => {
    const ratio = contrastRatio(
      resolve(pair.foreground, palette),
      resolve(pair.background, palette),
    );
    return { ...pair, ratio, passes: ratio >= pair.minimum };
  });
}

function formatRow(result: PairResult, palette: C6Palette): string {
  const status = result.passes ? 'ok  ' : 'FAIL';
  const ratio = result.ratio.toFixed(2).padStart(5);
  const fg = `${result.foreground} ${resolve(result.foreground, palette)}`;
  const bg = `${result.background} ${resolve(result.background, palette)}`;
  return `${status} ${ratio} (need ${result.minimum})  ${fg} on ${bg}`;
}

function report(title: string, pairs: Array<Pair>, palette: C6Palette): number {
  const results = evaluate(pairs, palette);
  process.stdout.write(`\n${title}\n`);
  for (const result of results) {
    process.stdout.write(`${formatRow(result, palette)}\n`);
  }
  return results.filter((result) => !result.passes).length;
}

function main(): void {
  const failures =
    report('C6 LIGHT', SHARED_PAIRS, C6_LIGHT) +
    report('C6 DARK', [...SHARED_PAIRS, ...DARK_ONLY_PAIRS], C6_DARK);
  process.stdout.write(`\n${failures} failing pair(s)\n`);
  if (failures > 0 && process.argv.includes('--strict')) {
    process.exitCode = 1;
  }
}

main();
