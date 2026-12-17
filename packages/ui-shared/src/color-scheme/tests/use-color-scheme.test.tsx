/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { COLOR_SCHEME_STORAGE_KEY } from '../color-scheme';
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

function metaContent(): string | undefined {
  return document.head.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
}

describe('useColorScheme', () => {
  let system: ReturnType<typeof mockSystemScheme>;

  beforeEach(() => {
    system = mockSystemScheme(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    document.head.querySelector('meta[name="color-scheme"]')?.remove();
  });

  it('starts from the stored preference', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'dark');
    const { result } = renderHook(() => useColorScheme());
    expect(result.current.preference).toBe('dark');
    expect(result.current.resolved).toBe('dark');
  });

  it('setPreference updates preference, resolved, storage and meta', () => {
    const { result } = renderHook(() => useColorScheme());
    act(() => result.current.setPreference('dark'));
    expect(result.current.preference).toBe('dark');
    expect(result.current.resolved).toBe('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
    expect(metaContent()).toBe('dark');
  });

  it('keeps every mounted hook in agreement', () => {
    const first = renderHook(() => useColorScheme());
    const second = renderHook(() => useColorScheme());
    act(() => first.result.current.setPreference('dark'));
    expect(second.result.current.preference).toBe('dark');
  });

  it('resolved follows a system change while preference is system', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'system');
    const { result } = renderHook(() => useColorScheme());
    expect(result.current.resolved).toBe('light');
    act(() => system.setDark(true));
    expect(result.current.resolved).toBe('dark');
  });

  it('keeps a stored dark when the system later turns dark then light', () => {
    const { result } = renderHook(() => useColorScheme());
    act(() => result.current.setPreference('dark'));
    act(() => system.setDark(true));
    expect(result.current.preference).toBe('dark');
    act(() => system.setDark(false));
    expect(result.current.preference).toBe('dark');
    expect(result.current.resolved).toBe('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBe('dark');
  });

  it('follows a storage event from another tab', () => {
    const { result } = renderHook(() => useColorScheme());
    expect(result.current.preference).toBe('light');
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
    const { result } = renderHook(() => useColorScheme());
    act(() => {
      globalThis.dispatchEvent(new StorageEvent('storage', { key: 'something-else' }));
    });
    expect(result.current.preference).toBe('light');
    expect(metaContent()).toBeUndefined();
  });
});
