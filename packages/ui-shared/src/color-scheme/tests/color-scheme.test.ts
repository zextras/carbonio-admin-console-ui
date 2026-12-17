/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  COLOR_SCHEME_STORAGE_KEY,
  readColorSchemePreference,
  resolveColorScheme,
  writeColorSchemePreference,
} from '../color-scheme';

function metaContent(): string | undefined {
  return document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
}

afterEach(() => {
  localStorage.clear();
  document.head.querySelector('meta[name="color-scheme"]')?.remove();
  vi.restoreAllMocks();
});

describe('readColorSchemePreference', () => {
  it('returns light when the key is absent', () => {
    expect(readColorSchemePreference()).toBe('light');
  });

  it('returns dark when dark is stored', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark');
    expect(readColorSchemePreference()).toBe('dark');
  });

  it('returns light when an unknown value is stored', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'purple');
    expect(readColorSchemePreference()).toBe('light');
  });

  it('returns light when localStorage throws', () => {
    vi.spyOn(globalThis.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readColorSchemePreference()).toBe('light');
  });
});

describe('writeColorSchemePreference', () => {
  it('stores dark and pins the meta to dark', () => {
    writeColorSchemePreference('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
    expect(metaContent()).toBe('dark');
  });

  it('stores system and lets the meta follow the OS', () => {
    writeColorSchemePreference('system');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('system');
    expect(metaContent()).toBe('light dark');
  });

  it('still updates the meta when storage throws', () => {
    vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    writeColorSchemePreference('dark');
    expect(metaContent()).toBe('dark');
  });
});

describe('resolveColorScheme', () => {
  it.each([
    { preference: 'system', systemPrefersDark: true, expected: 'dark' },
    { preference: 'system', systemPrefersDark: false, expected: 'light' },
    { preference: 'light', systemPrefersDark: true, expected: 'light' },
    { preference: 'dark', systemPrefersDark: false, expected: 'dark' },
  ] as const)(
    '$preference with system dark=$systemPrefersDark resolves to $expected',
    ({ preference, systemPrefersDark, expected }) => {
      expect(resolveColorScheme(preference, systemPrefersDark)).toBe(expected);
    },
  );
});
