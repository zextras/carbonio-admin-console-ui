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
  readAppliedColorSchemePreference,
  readStoredColorSchemePreference,
  resolveColorScheme,
  type ResolvedColorScheme,
  storeColorSchemePreference,
} from './color-scheme';

const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';

/** Same-tab change signal; other tabs are reached by the native `storage` event. */
const CHANGE_EVENT = 'carbonio-admin-color-scheme-change';

/** key === null: another tab cleared storage. */
function concernsPreference(event: StorageEvent): boolean {
  return event.key === COLOR_SCHEME_STORAGE_KEY || event.key === null;
}

function subscribe(onChange: () => void): () => void {
  function onStorage(event: StorageEvent): void {
    if (!concernsPreference(event)) return;
    applyColorSchemePreference(readStoredColorSchemePreference());
    onChange();
  }
  globalThis.addEventListener('storage', onStorage);
  globalThis.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    globalThis.removeEventListener('storage', onStorage);
    globalThis.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function setPreference(preference: ColorSchemePreference): void {
  storeColorSchemePreference(preference);
  applyColorSchemePreference(preference);
  globalThis.dispatchEvent(new Event(CHANGE_EVENT));
}

export type UseColorSchemeResult = {
  preference: ColorSchemePreference;
  resolved: ResolvedColorScheme;
  setPreference: (preference: ColorSchemePreference) => void;
};

/**
 * The admin's colour-scheme preference, the scheme actually rendered, and a setter that persists
 * the choice and applies it. Styling never needs this hook (CSS follows color-scheme); use it for
 * non-CSS branching, e.g. choosing between light and dark logo URLs.
 */
export function useColorScheme(): UseColorSchemeResult {
  const preference = useSyncExternalStore(subscribe, readAppliedColorSchemePreference);
  const systemPrefersDark = useMediaQuery(SYSTEM_DARK_QUERY);
  return {
    preference,
    resolved: resolveColorScheme(preference, systemPrefersDark),
    setPreference,
  };
}
