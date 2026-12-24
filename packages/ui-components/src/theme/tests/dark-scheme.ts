/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import '../theme.css';

import { afterEach, beforeEach } from 'vitest';

/** Computed colours of the dark palette that component tests assert on. */
export const DARK = {
  onAccent: 'rgb(255, 255, 255)',
  onStatus: 'rgb(255, 255, 255)',
  primary: 'rgb(43, 115, 210)',
  primaryText: 'rgb(80, 152, 250)',
  text: 'rgb(232, 232, 232)',
} as const;

/**
 * Renders every test of the enclosing describe in dark mode, the same way the shell does:
 * `<meta name="color-scheme" content="dark">` (Vitest browser mode cannot emulate media).
 * Inserted first in <head> so it is the meta the browser honours.
 */
export function useDarkScheme(): void {
  beforeEach(() => {
    document.head.insertAdjacentHTML('afterbegin', '<meta name="color-scheme" content="dark">');
  });
  afterEach(() => {
    document.head.querySelector('meta[name="color-scheme"]')?.remove();
  });
}
