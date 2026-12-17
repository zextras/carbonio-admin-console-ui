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
  onStatus: 'rgb(30, 33, 36)',
  primary: 'rgb(40, 110, 203)',
  primaryText: 'rgb(127, 176, 245)',
  text: 'rgb(232, 234, 237)',
} as const;

function setMetaScheme(content: string): void {
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.append(meta);
  }
  meta.content = content;
}

/**
 * Renders every test of the enclosing describe in dark mode, the same way the shell does:
 * `<meta name="color-scheme" content="dark">` (Vitest browser mode cannot emulate media).
 */
export function useDarkScheme(): void {
  beforeEach(() => {
    setMetaScheme('dark');
  });
  afterEach(() => {
    document.head.querySelector('meta[name="color-scheme"]')?.remove();
  });
}
