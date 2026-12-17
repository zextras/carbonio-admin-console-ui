/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSyncExternalStore } from 'react';

import { useMediaQuery } from '../hooks/use-media-query';
import {
  applyColorSchemePreference,
  COLOR_SCHEME_STORAGE_KEY,
  type ColorSchemePreference,
  readColorSchemePreference,
  resolveColorScheme,
  type ResolvedColorScheme,
  writeColorSchemePreference,
} from './color-scheme';

const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

/** Same-tab subscribers, notified by setPreference so every mounted hook agrees. */
const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  const onStorage = (event: StorageEvent): void => {
    // key === null: another tab cleared storage.
    if (event.key !== COLOR_SCHEME_STORAGE_KEY && event.key !== null) return;
    applyColorSchemePreference(readColorSchemePreference());
    onChange();
  };
  globalThis.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    globalThis.removeEventListener('storage', onStorage);
  };
}

function setPreference(preference: ColorSchemePreference): void {
  writeColorSchemePreference(preference);
  for (const listener of listeners) listener();
}

export type UseColorSchemeResult = {
  preference: ColorSchemePreference;
  resolved: ResolvedColorScheme;
  setPreference: (preference: ColorSchemePreference) => void;
};

/**
 * The admin's colour-scheme preference ('system' | 'light' | 'dark'), the scheme actually
 * rendered, and a setter that persists the choice and applies it immediately.
 * Styling never needs this hook (CSS follows color-scheme); use it for non-CSS branching,
 * e.g. choosing between light and dark logo URLs.
 */
export function useColorScheme(): UseColorSchemeResult {
  const preference = useSyncExternalStore(subscribe, readColorSchemePreference);
  const systemPrefersDark = useMediaQuery(SYSTEM_DARK_QUERY);
  return {
    preference,
    resolved: resolveColorScheme(preference, systemPrefersDark),
    setPreference,
  };
}
