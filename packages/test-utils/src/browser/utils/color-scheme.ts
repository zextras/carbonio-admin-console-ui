/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { afterEach, beforeEach } from 'vitest';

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
