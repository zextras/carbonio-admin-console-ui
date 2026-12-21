/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  COLOR_SCHEME_STORAGE_KEY,
  colorSchemeMetaContent,
  DEFAULT_COLOR_SCHEME_PREFERENCE,
  readStoredColorSchemePreference,
} from '../color-scheme';
import { useColorScheme } from '../use-color-scheme';

type Listener = () => void;

function mockSystemScheme(initiallyDark: boolean) {
  const state = { matches: initiallyDark, listeners: new Set<Listener>() };
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      media: query,
      get matches(): boolean {
        return state.matches;
      },
      addEventListener: (_type: string, listener: Listener): void => {
        state.listeners.add(listener);
      },
      removeEventListener: (_type: string, listener: Listener): void => {
        state.listeners.delete(listener);
      },
    })),
  );
  return {
    setDark(dark: boolean): void {
      state.matches = dark;
      state.listeners.forEach((listener) => listener());
    },
  };
}

function metaContent(): string | null | undefined {
  return document.head.querySelector('meta[name="color-scheme"]')?.getAttribute('content');
}

/** The page as index.html leaves it: the meta already holds the stored preference. */
function bootPage(): void {
  const content = colorSchemeMetaContent(readStoredColorSchemePreference());
  document.head.insertAdjacentHTML('beforeend', `<meta name="color-scheme" content="${content}">`);
}

function renderBootedHook() {
  bootPage();
  return renderHook(() => useColorScheme());
}

describe('useColorScheme', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.head.querySelector('meta[name="color-scheme"]')?.remove();
  });

  it('starts from the stored preference', () => {
    mockSystemScheme(false);
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark');
    const { result } = renderBootedHook();
    expect(result.current.preference).toBe('dark');
    expect(result.current.resolved).toBe('dark');
  });

  it('setPreference updates preference, resolved, storage and meta', () => {
    mockSystemScheme(false);
    const { result } = renderBootedHook();
    act(() => result.current.setPreference('dark'));
    expect(result.current.preference).toBe('dark');
    expect(result.current.resolved).toBe('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
    expect(metaContent()).toBe('dark');
  });

  it('still applies the choice to the page when storage is blocked', () => {
    mockSystemScheme(false);
    const { result } = renderBootedHook();
    vi.spyOn(globalThis.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    act(() => result.current.setPreference('dark'));
    expect(result.current.preference).toBe('dark');
    expect(metaContent()).toBe('dark');
    vi.restoreAllMocks();
  });

  it('keeps every mounted hook in agreement', () => {
    mockSystemScheme(false);
    bootPage();
    const { result: first } = renderHook(() => useColorScheme());
    const { result: second } = renderHook(() => useColorScheme());
    act(() => first.current.setPreference('dark'));
    expect(second.current.preference).toBe('dark');
  });

  it('resolved follows a system change while preference is system', () => {
    const system = mockSystemScheme(false);
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'system');
    const { result } = renderBootedHook();
    expect(result.current.resolved).toBe('light');
    act(() => system.setDark(true));
    expect(result.current.resolved).toBe('dark');
  });

  it('keeps a stored dark when the system later turns dark then light', () => {
    const system = mockSystemScheme(false);
    const { result } = renderBootedHook();
    act(() => result.current.setPreference('dark'));
    act(() => system.setDark(true));
    expect(result.current.preference).toBe('dark');
    act(() => system.setDark(false));
    expect(result.current.preference).toBe('dark');
    expect(result.current.resolved).toBe('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
  });

  it('follows a storage event from another tab', () => {
    mockSystemScheme(false);
    const { result } = renderBootedHook();
    expect(result.current.preference).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
    act(() => {
      // In a real browser the other tab has already written storage when the event fires.
      localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark');
      globalThis.dispatchEvent(
        new StorageEvent('storage', { key: COLOR_SCHEME_STORAGE_KEY, newValue: 'dark' }),
      );
    });
    expect(result.current.preference).toBe('dark');
    expect(metaContent()).toBe('dark');
  });

  it('ignores storage events for other keys', () => {
    mockSystemScheme(false);
    const { result } = renderBootedHook();
    act(() => {
      localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark');
      globalThis.dispatchEvent(new StorageEvent('storage', { key: 'something-else' }));
    });
    expect(result.current.preference).toBe(DEFAULT_COLOR_SCHEME_PREFERENCE);
    expect(metaContent()).toBe(colorSchemeMetaContent(DEFAULT_COLOR_SCHEME_PREFERENCE));
  });
});
