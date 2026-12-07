/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

const mockCheckDomainQuotaRight = vi.hoisted(() => vi.fn());

vi.mock('../check-domain-quota-right', () => ({
  DOMAIN_QUOTA_RIGHT: 'getDomainQuotaUsage',
  checkDomainQuotaRight: mockCheckDomainQuotaRight,
}));

vi.mock('@zextras/ui-shared', () => ({
  useUserAccount: vi.fn(),
  useUserSettings: vi.fn(),
}));

import { useUserAccount, useUserSettings } from '@zextras/ui-shared';

import { useCanViewDomainQuotaReport } from '../use-can-view-domain-quota-report';

const useUserAccountMock = useUserAccount as unknown as Mock;
const useUserSettingsMock = useUserSettings as unknown as Mock;

function makeWrapper() {
  const queryClient = new QueryClient();
  return function QueryWrapper({ children }: { children: ReactNode }): ReactNode {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useCanViewDomainQuotaReport', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUserAccountMock.mockReturnValue({ id: 'admin-id', name: 'admin@example.com' });
  });

  it('should allow a global admin without asking the mailbox', () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'TRUE' } });

    const { result } = renderHook(() => useCanViewDomainQuotaReport('example.com'), {
      wrapper: makeWrapper(),
    });

    expect(result.current).toBe(true);
    expect(mockCheckDomainQuotaRight).not.toHaveBeenCalled();
  });

  it('should allow a delegated admin granted the right on the domain', async () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
    mockCheckDomainQuotaRight.mockResolvedValue(true);

    const { result } = renderHook(() => useCanViewDomainQuotaReport('example.com'), {
      wrapper: makeWrapper(),
    });

    expect(result.current).toBe(false);
    await waitFor(() => expect(result.current).toBe(true));
    expect(mockCheckDomainQuotaRight).toHaveBeenCalledWith('example.com', 'admin-id');
  });

  it('should deny a delegated admin without the right', async () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
    mockCheckDomainQuotaRight.mockResolvedValue(false);

    const { result } = renderHook(() => useCanViewDomainQuotaReport('example.com'), {
      wrapper: makeWrapper(),
    });

    await waitFor(() => expect(mockCheckDomainQuotaRight).toHaveBeenCalled());
    expect(result.current).toBe(false);
  });

  it('should deny while the domain is not known yet', () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });

    const { result } = renderHook(() => useCanViewDomainQuotaReport(undefined), {
      wrapper: makeWrapper(),
    });

    expect(result.current).toBe(false);
    expect(mockCheckDomainQuotaRight).not.toHaveBeenCalled();
  });
});
