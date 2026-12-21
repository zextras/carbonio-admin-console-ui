/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  applyColorSchemePreference,
  COLOR_SCHEME_STORAGE_KEY,
  colorSchemeMetaContent,
  DEFAULT_COLOR_SCHEME_PREFERENCE,
  parseColorSchemePreference,
  preferenceFromMetaContent,
  readAppliedColorSchemePreference,
  readStoredColorSchemePreference,
  resolveColorScheme,
  storeColorSchemePreference,
} from '../color-scheme';

const META_SELECTOR = 'meta[name="color-scheme"]';

function metaContent(): string | null | undefined {
  return document.head.querySelector(META_SELECTOR)?.getAttribute('content');
}

afterEach(() => {
  localStorage.clear();
  document.head.querySelector(META_SELECTOR)?.remove();
  vi.restoreAllMocks();
});

describe('parseColorSchemePreference', () => {
  it.each(['system', 'light', 'dark'] as const)('keeps %s', (value) => {
    expect(parseColorSchemePreference(value)).toBe(value);
  });

  it.each([null, undefined, '', 'purple', 'null', 42])('maps %s to the default', (value) => {
    expect(parseColorSchemePreference(value)).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
  });
});

describe('colorSchemeMetaContent / preferenceFromMetaContent', () => {
  it.each([
    { preference: 'system', content: 'light dark' },
    { preference: 'light', content: 'light' },
    { preference: 'dark', content: 'dark' },
  ] as const)('$preference <-> "$content"', ({ preference, content }) => {
    expect(colorSchemeMetaContent(preference)).toBe(content);
    expect(preferenceFromMetaContent(content)).toBe(preference);
  });

  it.each([null, undefined, '', 'only light'])('reads %s as the default', (content) => {
    expect(preferenceFromMetaContent(content)).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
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

describe('readStoredColorSchemePreference', () => {
  it('returns the default when the key is absent', () => {
    expect(readStoredColorSchemePreference()).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
  });

  it('returns dark when dark is stored', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark');
    expect(readStoredColorSchemePreference()).toBe('dark');
  });

  it('returns the default when an unknown value is stored', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'purple');
    expect(readStoredColorSchemePreference()).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
  });

  it('returns the default when localStorage throws', () => {
    vi.spyOn(globalThis.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(readStoredColorSchemePreference()).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
  });
});

describe('storeColorSchemePreference', () => {
  it('stores the preference', () => {
    storeColorSchemePreference('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
  });

  it('does not throw when storage is blocked', () => {
    vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    expect(() => storeColorSchemePreference('dark')).not.toThrow();
  });
});

describe('applyColorSchemePreference / readAppliedColorSchemePreference', () => {
  beforeEach(() => {
    document.head.insertAdjacentHTML(
      'beforeend',
      '<meta name="color-scheme" content="light dark">',
    );
  });

  it.each([
    { preference: 'dark', content: 'dark' },
    { preference: 'system', content: 'light dark' },
  ] as const)('applies $preference as "$content"', ({ preference, content }) => {
    applyColorSchemePreference(preference);
    expect(metaContent()).toBe(content);
    expect(readAppliedColorSchemePreference()).toBe(preference);
  });

  it('does not create a meta when the page has none', () => {
    document.head.querySelector(META_SELECTOR)?.remove();
    applyColorSchemePreference('dark');
    expect(document.head.querySelector(META_SELECTOR)).toBeNull();
    expect(readAppliedColorSchemePreference()).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
  });
});
