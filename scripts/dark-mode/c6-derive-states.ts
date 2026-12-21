/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Derives the dark value of every admin-panel colour token state from the C6 dark palette.
 * C6 only defines one value per role; our tokens have five states per family, so the
 * missing states are derived with C6's own model:
 *   - neutral surfaces: hover/focus = base + white at --c6-hover (8%), active = + --c6-press (12%)
 *   - ink (text-like):   hover/focus = mix with white 15%, active = 25%
 *   - status fills:      hover/focus = mix with black 12%, active = 20%, disabled = 40% on surface
 *
 * Usage: pnpm exec tsx scripts/dark-mode/c6-derive-states.ts [--css]
 * Default output is a table; --css prints `--color-<family>-<state>: <dark>;` lines.
 */

import { C6_DARK, C6_HOVER_ALPHA, C6_PRESS_ALPHA } from './c6-palette';
import { BLACK, mix, WHITE } from './color-math';

type State = 'regular' | 'hover' | 'focus' | 'active' | 'disabled';

type StateSet = Readonly<Record<State, string>>;

const INK_HOVER = 0.15;
const INK_ACTIVE = 0.25;
const FILL_HOVER = 0.12;
const FILL_ACTIVE = 0.2;
const FILL_DISABLED_ON_SURFACE = 0.6;
/** gray2 has no C6 role: placed 35% of the way from border-subtle to border. */
const GRAY2_POSITION = 0.35;

function neutral(base: string): StateSet {
  const hover = mix(base, WHITE, C6_HOVER_ALPHA);
  return {
    regular: base,
    hover,
    focus: hover,
    active: mix(base, WHITE, C6_PRESS_ALPHA),
    disabled: base,
  };
}

function ink(base: string): StateSet {
  const hover = mix(base, WHITE, INK_HOVER);
  return {
    regular: base,
    hover,
    focus: hover,
    active: mix(base, WHITE, INK_ACTIVE),
    disabled: C6_DARK.textDisabled,
  };
}

function statusFill(base: string): StateSet {
  const hover = mix(base, BLACK, FILL_HOVER);
  return {
    regular: base,
    hover,
    focus: hover,
    active: mix(base, BLACK, FILL_ACTIVE),
    disabled: mix(base, C6_DARK.surface, FILL_DISABLED_ON_SURFACE),
  };
}

/** Token family (as in `--color-<family>-<state>`) to its dark state set. */
const DARK_FAMILIES: Readonly<Record<string, StateSet>> = {
  text: ink(C6_DARK.text),
  gray0: ink(C6_DARK.text),
  gray1: ink(C6_DARK.text2),
  secondary: ink(C6_DARK.text2),
  gray2: neutral(mix(C6_DARK.borderSubtle, C6_DARK.border, GRAY2_POSITION)),
  gray3: neutral(C6_DARK.borderSubtle),
  gray4: neutral(C6_DARK.subtle),
  header: neutral(C6_DARK.subtle),
  gray5: neutral(C6_DARK.canvas),
  gray6: neutral(C6_DARK.surface),
  primary: {
    regular: C6_DARK.brand,
    hover: C6_DARK.brandHover,
    focus: C6_DARK.brandHover,
    active: C6_DARK.brandPressed,
    disabled: mix(C6_DARK.brand, C6_DARK.surface, FILL_DISABLED_ON_SURFACE),
  },
  'primary-text': ink(C6_DARK.brandText),
  highlight: {
    regular: C6_DARK.brandSubtle,
    hover: C6_DARK.brandSubtleHover,
    focus: C6_DARK.brandSubtleHover,
    active: mix(C6_DARK.brandSubtleHover, WHITE, C6_HOVER_ALPHA),
    disabled: C6_DARK.brandSubtle,
  },
  error: statusFill(C6_DARK.error),
  warning: statusFill(C6_DARK.warning),
  success: statusFill(C6_DARK.success),
  info: statusFill(C6_DARK.info),
};

const STATES: Array<State> = ['regular', 'hover', 'focus', 'active', 'disabled'];

function stateCells(states: StateSet): string {
  return STATES.map((state) => `${state}:${states[state]}`).join('  ');
}

function tableLines(): Array<string> {
  return Object.entries(DARK_FAMILIES).map(
    ([family, states]) => `${family.padEnd(10)} ${stateCells(states)}`,
  );
}

function cssLines(): Array<string> {
  return Object.entries(DARK_FAMILIES).flatMap(([family, states]) =>
    STATES.map((state) => `--color-${family}-${state}: ${states[state]};`),
  );
}

const lines = process.argv.includes('--css') ? cssLines() : tableLines();
process.stdout.write(`${lines.join('\n')}\n`);
