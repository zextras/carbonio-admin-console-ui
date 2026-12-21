/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type ColorSchemePreference = 'system' | 'light' | 'dark';

export type ResolvedColorScheme = 'light' | 'dark';

export const COLOR_SCHEME_STORAGE_KEY = 'carbonio-admin-color-scheme';

export const DEFAULT_COLOR_SCHEME_PREFERENCE: ColorSchemePreference = 'system';

/** Preference → `<meta name="color-scheme">` content; the single mapping, used both ways. */
const META_CONTENT: Readonly<Record<ColorSchemePreference, string>> = {
  system: 'light dark',
  light: 'light',
  dark: 'dark',
};

const PREFERENCES = Object.keys(META_CONTENT) as ReadonlyArray<ColorSchemePreference>;

const META_SELECTOR = 'meta[name="color-scheme"]';

// Pure

export function isColorSchemePreference(value: unknown): value is ColorSchemePreference {
  // Widened so `includes` accepts any value; a readonly array is safely covariant.
  const knownValues: ReadonlyArray<unknown> = PREFERENCES;
  return knownValues.includes(value);
}

export function parseColorSchemePreference(value: unknown): ColorSchemePreference {
  return isColorSchemePreference(value) ? value : DEFAULT_COLOR_SCHEME_PREFERENCE;
}

export function colorSchemeMetaContent(preference: ColorSchemePreference): string {
  return META_CONTENT[preference];
}

export function preferenceFromMetaContent(
  content: string | null | undefined,
): ColorSchemePreference {
  return (
    PREFERENCES.find((preference) => META_CONTENT[preference] === content) ??
    DEFAULT_COLOR_SCHEME_PREFERENCE
  );
}

export function resolveColorScheme(
  preference: ColorSchemePreference,
  systemPrefersDark: boolean,
): ResolvedColorScheme {
  if (preference !== 'system') return preference;
  return systemPrefersDark ? 'dark' : 'light';
}

// Effects. Storage keeps the choice across reloads; the meta is what the page renders, so it is
// the current preference.

/** Blocked storage (privacy settings, sandboxed frames) yields `fallback` instead of throwing. */
function withStorage<T>(access: (storage: Storage) => T, fallback: T): T {
  try {
    return access(globalThis.localStorage);
  } catch {
    return fallback;
  }
}

export function readStoredColorSchemePreference(): ColorSchemePreference {
  return parseColorSchemePreference(
    withStorage((storage) => storage.getItem(COLOR_SCHEME_STORAGE_KEY), null),
  );
}

export function storeColorSchemePreference(preference: ColorSchemePreference): void {
  withStorage((storage) => storage.setItem(COLOR_SCHEME_STORAGE_KEY, preference), undefined);
}

/** index.html declares the meta; a page without it has nothing to apply to. */
export function applyColorSchemePreference(preference: ColorSchemePreference): void {
  document.head
    .querySelector(META_SELECTOR)
    ?.setAttribute('content', colorSchemeMetaContent(preference));
}

export function readAppliedColorSchemePreference(): ColorSchemePreference {
  return preferenceFromMetaContent(
    document.head.querySelector(META_SELECTOR)?.getAttribute('content'),
  );
}
