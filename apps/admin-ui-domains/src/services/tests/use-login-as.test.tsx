/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../login-as', () => ({
  addLoginAs: vi.fn(),
  deleteLoginAs: vi.fn(),
  getLoginAs: vi.fn(),
}));

import { getUserLoginAsQueryKey } from '../get-user-login-as';
import { addLoginAs, deleteLoginAs, getLoginAs } from '../login-as';
import { loginAsQueryKey, useLoginAsMutation } from '../use-login-as';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      mutations: { retry: false },
      queries: { retry: false },
    },
  });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'Wrapper';
  return { wrapper: Wrapper, queryClient };
}

describe('useLoginAsMutation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(addLoginAs).mockResolvedValue(undefined);
    vi.mocked(deleteLoginAs).mockResolvedValue(undefined);
  });

  it('exports the Login as query key and getter', () => {
    expect(loginAsQueryKey('acc-1')).toEqual(['login-as', 'acc-1']);
    expect(getLoginAs).toBeTypeOf('function');
  });

  it('adds the grant and updates the cached state when enabled', async () => {
    const { wrapper, queryClient } = createWrapper();
    const { result } = renderHook(() => useLoginAsMutation('acc-1', false), { wrapper });

    result.current.mutate(true);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(addLoginAs).toHaveBeenCalledWith('acc-1');
    expect(deleteLoginAs).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(loginAsQueryKey('acc-1'))).toBe(true);
  });

  it('deletes the grant and updates the cached state when disabled', async () => {
    const { wrapper, queryClient } = createWrapper();
    const { result } = renderHook(() => useLoginAsMutation('acc-1', false), { wrapper });

    result.current.mutate(false);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteLoginAs).toHaveBeenCalledWith('acc-1');
    expect(addLoginAs).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(loginAsQueryKey('acc-1'))).toBe(false);
  });

  it('invalidates authenticated-user permission after success', async () => {
    const { wrapper, queryClient } = createWrapper();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useLoginAsMutation('acc-1', true), { wrapper });

    result.current.mutate(true);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: getUserLoginAsQueryKey });
  });

  it('does not invalidate authenticated-user permission for another account', async () => {
    const { wrapper, queryClient } = createWrapper();
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    const { result } = renderHook(() => useLoginAsMutation('acc-2', false), { wrapper });

    result.current.mutate(true);

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateQueries).not.toHaveBeenCalled();
  });
});
