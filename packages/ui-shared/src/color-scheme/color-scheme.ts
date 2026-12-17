/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/**
 * Admin-panel colour-scheme preference. The stored value is reflected into
 * `<meta name="color-scheme">`; theme.css maps that meta onto the `color-scheme` property.
 * apps/admin-ui-bootstrap/index.html repeats this logic in an inline pre-paint script
 * (it must run before any module loads); its test keeps the two in sync.
 */

export type ColorSchemePreference = 'system' | 'light' | 'dark';

export type ResolvedColorScheme = 'light' | 'dark';

export const COLOR_SCHEME_STORAGE_KEY = 'carbonio-admin-color-scheme';

/** 'light' until design/QA sign-off; then 'system' (follow the OS). */
export const DEFAULT_COLOR_SCHEME_PREFERENCE: ColorSchemePreference = 'light';

const PREFERENCES: ReadonlySet<string> = new Set<ColorSchemePreference>([
  'system',
  'light',
  'dark',
]);

export function isColorSchemePreference(value: unknown): value is ColorSchemePreference {
  return typeof value === 'string' && PREFERENCES.has(value);
}

export function readColorSchemePreference(): ColorSchemePreference {
  try {
    const stored = globalThis.localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
    return isColorSchemePreference(stored) ? stored : DEFAULT_COLOR_SCHEME_PREFERENCE;
  } catch {
    return DEFAULT_COLOR_SCHEME_PREFERENCE;
  }
}

export function applyColorSchemePreference(preference: ColorSchemePreference): void {
  let meta = document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.prepend(meta);
  }
  meta.content = preference === 'system' ? 'light dark' : preference;
}

export function writeColorSchemePreference(preference: ColorSchemePreference): void {
  try {
    globalThis.localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, preference);
  } catch {
    // Storage blocked: the choice still applies to this page, it just won't persist.
  }
  applyColorSchemePreference(preference);
}

export function resolveColorScheme(
  preference: ColorSchemePreference,
  systemPrefersDark: boolean,
): ResolvedColorScheme {
  if (preference !== 'system') return preference;
  return systemPrefersDark ? 'dark' : 'light';
}
