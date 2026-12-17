/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@zextras/ui-shared', () => ({
  getCosGeneralInformation: vi.fn(),
}));

import { getCosGeneralInformation } from '@zextras/ui-shared';

import { useCosDetail } from '../use-cos-detail';

function createWrapper() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'Wrapper';
  return Wrapper;
}

describe('useCosDetail', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exposes the edition that GetCos returns in _attrs', async () => {
    vi.mocked(getCosGeneralInformation).mockResolvedValue({
      cos: [
        {
          id: 'cos-1',
          name: 'default',
          a: [{ n: 'cn', _content: 'default' }],
          _attrs: { edition: 'workspace' },
        },
      ],
    });

    const { result } = renderHook(() => useCosDetail('cos-1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.edition).toBe('workspace');
  });

  it('keeps flattening the a attributes', async () => {
    vi.mocked(getCosGeneralInformation).mockResolvedValue({
      cos: [{ id: 'cos-1', a: [{ n: 'zimbraFeatureMailEnabled', _content: 'TRUE' }] }],
    });

    const { result } = renderHook(() => useCosDetail('cos-1'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.zimbraFeatureMailEnabled).toBe('TRUE');
  });
});
