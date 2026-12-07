/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

const mockCheckSetAccountQuotaRight = vi.hoisted(() => vi.fn());

vi.mock('../check-set-account-quota-right', () => ({
  SET_ACCOUNT_QUOTA_RIGHT: 'set.account.zimbraHABSeniorityIndex',
  checkSetAccountQuotaRight: mockCheckSetAccountQuotaRight,
}));

vi.mock('@zextras/ui-shared', () => ({
  useUserAccount: vi.fn(),
  useUserSettings: vi.fn(),
}));

import { useUserAccount, useUserSettings } from '@zextras/ui-shared';

import { useCanSetAccountQuota } from '../use-can-set-account-quota';

const useUserAccountMock = useUserAccount as unknown as Mock;
const useUserSettingsMock = useUserSettings as unknown as Mock;

function makeWrapper() {
  const queryClient = new QueryClient();
  return function QueryWrapper({ children }: { children: ReactNode }): ReactNode {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useCanSetAccountQuota', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUserAccountMock.mockReturnValue({ id: 'admin-id', name: 'admin@example.com' });
  });

  it('should allow a global admin without asking the mailbox', () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'TRUE' } });

    const { result } = renderHook(() => useCanSetAccountQuota('account-id'), {
      wrapper: makeWrapper(),
    });

    expect(result.current).toBe(true);
    expect(mockCheckSetAccountQuotaRight).not.toHaveBeenCalled();
  });

  it('should allow a delegated admin granted the right on the account', async () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
    mockCheckSetAccountQuotaRight.mockResolvedValue(true);

    const { result } = renderHook(() => useCanSetAccountQuota('account-id'), {
      wrapper: makeWrapper(),
    });

    expect(result.current).toBe(false);
    await waitFor(() => expect(result.current).toBe(true));
    expect(mockCheckSetAccountQuotaRight).toHaveBeenCalledWith('account-id', 'admin-id');
  });

  it('should deny a delegated admin without the right', async () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
    mockCheckSetAccountQuotaRight.mockResolvedValue(false);

    const { result } = renderHook(() => useCanSetAccountQuota('account-id'), {
      wrapper: makeWrapper(),
    });

    await waitFor(() => expect(mockCheckSetAccountQuotaRight).toHaveBeenCalled());
    expect(result.current).toBe(false);
  });

  it('should deny while the account is not known yet', () => {
    useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });

    const { result } = renderHook(() => useCanSetAccountQuota(undefined), {
      wrapper: makeWrapper(),
    });

    expect(result.current).toBe(false);
    expect(mockCheckSetAccountQuotaRight).not.toHaveBeenCalled();
  });
});
