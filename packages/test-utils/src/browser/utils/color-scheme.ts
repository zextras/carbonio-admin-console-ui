/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { afterEach, beforeEach } from 'vitest';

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
