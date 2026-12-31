/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockUseAccountDetail = vi.hoisted(() => vi.fn());
const mockUseAccountSpecificDetail = vi.hoisted(() => vi.fn());
const mockUseCosDetail = vi.hoisted(() => vi.fn());
const mockUseSignatures = vi.hoisted(() => vi.fn());
const mockUseAccountMembership = vi.hoisted(() => vi.fn());
const mockUseUserSessions = vi.hoisted(() => vi.fn());
const mockUseOtpList = vi.hoisted(() => vi.fn());
const mockUseCredentialList = vi.hoisted(() => vi.fn());
const mockUseAccountGrants = vi.hoisted(() => vi.fn());
const mockUseAccountQuota = vi.hoisted(() => vi.fn());
const mockUseAccountCoreAttributes = vi.hoisted(() => vi.fn());
const mockUseAddAccountAlias = vi.hoisted(() => vi.fn());
const mockUseDeleteAccountAlias = vi.hoisted(() => vi.fn());
const mockUseModifyAccountAttributes = vi.hoisted(() => vi.fn());
const mockUseRemoveDistributionListMember = vi.hoisted(() => vi.fn());
const mockUseRenameAccount = vi.hoisted(() => vi.fn());
const mockUseSetAccountQuota = vi.hoisted(() => vi.fn());
const mockUseSetPassword = vi.hoisted(() => vi.fn());
const mockUseLoginAsMutation = vi.hoisted(() => vi.fn());
const mockGetLoginAs = vi.hoisted(() => vi.fn());
const mockCheckRightRequest = vi.hoisted(() => vi.fn());
const mockFlushCache = vi.hoisted(() => vi.fn());
const mockSetCoreAttributes = vi.hoisted(() => vi.fn());
const mockUseIsAdvanced = vi.hoisted(() => vi.fn());
const mockUseSnackbar = vi.hoisted(() => vi.fn());
const mockUseUserAccount = vi.hoisted(() => vi.fn());
const mockUseUserSettings = vi.hoisted(() => vi.fn());
const mockCreateSnackbar = vi.hoisted(() => vi.fn());
const mockUseQuotaNotificationConfig = vi.hoisted(() => vi.fn(() => ({ data: undefined })));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (_key: string, fallback?: string) => fallback ?? _key }),
}));

vi.mock('@zextras/ui-shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@zextras/ui-shared')>()),
  flushCache: mockFlushCache,
  setCoreAttributes: mockSetCoreAttributes,
  useIsAdvanced: mockUseIsAdvanced,
  useQuotaNotificationConfig: mockUseQuotaNotificationConfig,
  useSnackbar: mockUseSnackbar,
  useUserAccount: mockUseUserAccount,
  useUserSettings: mockUseUserSettings,
}));

vi.mock('../../../services/check-right', () => ({
  checkRightRequest: mockCheckRightRequest,
}));

vi.mock('../../../services/use-account-detail', () => ({
  useAccountDetail: mockUseAccountDetail,
  useAccountSpecificDetail: mockUseAccountSpecificDetail,
}));

vi.mock('../../../services/use-account-core-attributes', () => ({
  useAccountCoreAttributes: mockUseAccountCoreAttributes,
}));

vi.mock('../../../services/use-cos-detail', () => ({
  useCosDetail: mockUseCosDetail,
}));

vi.mock('../../../services/use-signatures', () => ({
  useSignatures: mockUseSignatures,
}));

vi.mock('../../../services/use-account-membership', () => ({
  useAccountMembership: mockUseAccountMembership,
}));

vi.mock('../../../services/use-user-sessions', () => ({
  useUserSessions: mockUseUserSessions,
}));

vi.mock('../../../services/use-otp-credential-list', () => ({
  useOtpList: mockUseOtpList,
  useCredentialList: mockUseCredentialList,
}));

vi.mock('../../../services/use-account-grants', () => ({
  useAccountGrants: mockUseAccountGrants,
}));

vi.mock('../../../services/use-account-quota', () => ({
  useAccountQuota: mockUseAccountQuota,
}));

vi.mock('../../../services/use-add-account-alias', () => ({
  useAddAccountAlias: mockUseAddAccountAlias,
}));

vi.mock('../../../services/use-delete-account-alias', () => ({
  useDeleteAccountAlias: mockUseDeleteAccountAlias,
}));

vi.mock('../../../services/use-login-as', () => ({
  getLoginAs: mockGetLoginAs,
  loginAsQueryKey: (accountId: string) => ['login-as', accountId] as const,
  useLoginAsMutation: mockUseLoginAsMutation,
}));

vi.mock('../../../services/use-modify-account-attributes', () => ({
  useModifyAccountAttributes: mockUseModifyAccountAttributes,
}));

vi.mock('../../../services/use-remove-distribution-list-member', () => ({
  useRemoveDistributionListMember: mockUseRemoveDistributionListMember,
}));

vi.mock('../../../services/use-rename-account', () => ({
  useRenameAccount: mockUseRenameAccount,
}));

vi.mock('../../../services/use-set-account-quota', () => ({
  useSetAccountQuota: mockUseSetAccountQuota,
}));

vi.mock('../../../services/use-set-password', () => ({
  useSetPassword: mockUseSetPassword,
}));

import { useAccountFormProvider } from '../account-form-provider';

function createWrapper(queryClient: QueryClient) {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'Wrapper';
  return Wrapper;
}

function createDetail(overrides: Record<string, unknown> = {}): Record<string, any> {
  return {
    zimbraId: 'acc-1',
    name: 'jane@example.com',
    sn: 'Doe',
    displayName: 'Old Display Name',
    zimbraPasswordMinLength: '6',
    ...overrides,
  };
}

describe('useAccountFormProvider', () => {
  const account = { id: 'acc-1', name: 'jane@example.com' };
  const onSaved = vi.fn();
  const onDomainRenamed = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();

    mockUseAccountSpecificDetail.mockReturnValue({ data: {} });
    mockUseCosDetail.mockReturnValue({ data: {} });
    mockUseSignatures.mockReturnValue({ data: [] });
    mockUseAccountMembership.mockReturnValue({ data: [] });
    mockUseUserSessions.mockReturnValue({ data: [] });
    mockUseOtpList.mockReturnValue({ data: [] });
    mockUseCredentialList.mockReturnValue({ data: [] });
    mockUseAccountGrants.mockReturnValue({ data: undefined, refetch: vi.fn() });
    mockUseAccountQuota.mockReturnValue({ data: undefined });
    mockUseAccountCoreAttributes.mockReturnValue({ data: undefined });
    mockUseAddAccountAlias.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue({}) });
    mockUseDeleteAccountAlias.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue({}) });
    mockUseModifyAccountAttributes.mockReturnValue({
      mutateAsync: vi.fn().mockResolvedValue({ ok: true }),
    });
    mockUseRemoveDistributionListMember.mockReturnValue({
      mutateAsync: vi.fn().mockResolvedValue({}),
    });
    mockUseRenameAccount.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue({}) });
    mockUseSetAccountQuota.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue({}) });
    mockUseSetPassword.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue({}) });
    mockUseLoginAsMutation.mockReturnValue({ mutateAsync: vi.fn().mockResolvedValue(undefined) });
    mockGetLoginAs.mockResolvedValue(false);
    mockCheckRightRequest.mockResolvedValue({ allow: false });
    mockFlushCache.mockResolvedValue(undefined);
    mockSetCoreAttributes.mockResolvedValue({});
    mockUseIsAdvanced.mockReturnValue(false);
    mockUseSnackbar.mockReturnValue(mockCreateSnackbar);
    mockUseUserAccount.mockReturnValue({ id: 'other-admin' });
    mockUseUserSettings.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
    mockUseAccountDetail.mockReturnValue({ data: createDetail() });
  });

  it('syncs the baseline when only the Login as flag changes (keeping detail/quota/core attrs stable)', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockUseIsAdvanced.mockReturnValue(true);
    const detail = createDetail();
    mockUseAccountDetail.mockReturnValue({ data: detail });
    queryClient.setQueryData(['login-as', account.id], false);

    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.loginAs).toBe(false));

    act(() => {
      queryClient.setQueryData(['login-as', account.id], true);
    });

    await waitFor(() => expect(result.current.savedValues.loginAs).toBe(true));
  });

  it('flushes the account cache after saving when the current user is a global admin', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockUseUserSettings.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'TRUE' } });

    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('displayName', 'New Display Name');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(mockFlushCache).toHaveBeenCalledWith('account', 'id', 'acc-1');
  });

  it('does not flush the account cache after saving when the current user is not a global admin', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockUseUserSettings.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });

    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('displayName', 'Another Display Name');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    const modifyAccountAttributes = mockUseModifyAccountAttributes.mock.results[0]?.value;
    expect(modifyAccountAttributes.mutateAsync).toHaveBeenCalled();
    expect(mockFlushCache).not.toHaveBeenCalled();
  });

  it('blocks submission and shows an error when the surname is blank', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('sn', '   ');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(mockCreateSnackbar).toHaveBeenCalledWith(
      expect.objectContaining({ label: 'Surname is required' }),
    );
    const modifyAccountAttributes = mockUseModifyAccountAttributes.mock.results[0]?.value;
    expect(modifyAccountAttributes.mutateAsync).not.toHaveBeenCalled();
  });

  it('sends nothing, not even the admin rights removal, when the recovery email is invalid', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('zimbraPrefPasswordRecoveryAddress', 'recovery@');
      result.current.form.setFieldValue('zimbraIsAdminAccount', 'FALSE');
      result.current.form.setFieldValue('deleteAdministrationRights', [{ id: 'list-1' }]);
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(mockCreateSnackbar).toHaveBeenCalledWith({
      severity: 'error',
      label: 'The user recovery email is not a valid email address',
    });
    const modifyAccountAttributes = mockUseModifyAccountAttributes.mock.results[0]?.value;
    expect(modifyAccountAttributes.mutateAsync).not.toHaveBeenCalled();
    const removeMember = mockUseRemoveDistributionListMember.mock.results[0]?.value;
    expect(removeMember.mutateAsync).not.toHaveBeenCalled();
  });

  it('saves other changes when the stored recovery email is invalid but unchanged', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockUseAccountDetail.mockReturnValue({
      data: createDetail({ zimbraPrefPasswordRecoveryAddress: 'recovery@localhost' }),
    });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('displayName', 'New Display Name');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    const modifyAccountAttributes = mockUseModifyAccountAttributes.mock.results[0]?.value;
    expect(modifyAccountAttributes.mutateAsync).toHaveBeenCalledWith({
      id: 'acc-1',
      modifiedData: { displayName: 'New Display Name' },
    });
  });

  it('saves other changes when the stored quota is over the domain limit', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockUseIsAdvanced.mockReturnValue(true);
    const storedLimit = { type: 'limited', value: 21_474_836_480 };
    const quota = {
      data: {
        type: 'success',
        totalComputedLimit: storedLimit,
        totalLimitSource: 'account',
        totalStatus: 'UNDERQUOTA',
        totalUsed: 0,
        usedByModules: { mailbox: 0, files: 0, wsc: 0 },
      },
    };
    mockUseAccountQuota.mockReturnValue(quota);
    const { result } = renderHook(
      () =>
        useAccountFormProvider({
          account,
          onSaved,
          onDomainRenamed,
          domainQuotaLimit: 10_737_418_240,
        }),
      { wrapper: createWrapper(queryClient) },
    );
    await waitFor(() =>
      expect(result.current.savedValues.totalComputedQuotaLimit).toEqual(storedLimit),
    );

    act(() => {
      result.current.form.setFieldValue('displayName', 'New Display Name');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    const { mutateAsync: modify } = mockUseModifyAccountAttributes.mock.results[0].value;
    expect(modify.mock.calls).toEqual([
      [{ id: 'acc-1', modifiedData: { displayName: 'New Display Name' } }],
    ]);
    const { mutateAsync: setQuota } = mockUseSetAccountQuota.mock.results[0].value;
    expect(setQuota).not.toHaveBeenCalled();
    expect(mockCreateSnackbar).not.toHaveBeenCalledWith(
      expect.objectContaining({ severity: 'error' }),
    );
  });

  it('shows the generic error when a quota save fails without a message', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    mockUseIsAdvanced.mockReturnValue(true);
    mockUseSetAccountQuota.mockReturnValue({
      mutateAsync: vi.fn().mockRejectedValue(new Error('')),
    });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );
    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('totalComputedQuotaLimit', { type: 'unlimited' });
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(mockCreateSnackbar.mock.calls).toEqual([
      [{ severity: 'error', label: 'Something went wrong. Please try again.' }],
    ]);
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('blocks submission and shows an error when the new password is too short', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('password', '123');
      result.current.form.setFieldValue('repeatPassword', '123');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(mockCreateSnackbar).toHaveBeenCalledWith(
      expect.objectContaining({ label: 'The password must have at least {{min}} characters' }),
    );
    const modifyAccountAttributes = mockUseModifyAccountAttributes.mock.results[0]?.value;
    expect(modifyAccountAttributes.mutateAsync).not.toHaveBeenCalled();
  });

  it.each([
    ['a blank surname', { sn: ' ' }, 'Surname is required'],
    [
      'a short password',
      { password: '123', repeatPassword: '123' },
      'The password must have at least {{min}} characters',
    ],
    [
      'a repeated password that does not match',
      { password: 'secret123', repeatPassword: 'secret124' },
      'Passwords do not match',
    ],
    [
      'an invalid phone number',
      { mobile: '+39 abc' },
      'Phone numbers can contain only digits, spaces and the symbols -+()/,.',
    ],
    [
      'a quota over the domain limit',
      { totalComputedQuotaLimit: { type: 'limited', value: 21_474_836_480 } },
      'The total quota exceeds the domain limit',
    ],
  ])('sends nothing, not even the admin rights removal, with %s', async (_case, changes, label) => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(
      () =>
        useAccountFormProvider({
          account,
          onSaved,
          onDomainRenamed,
          domainQuotaLimit: 10_737_418_240,
        }),
      { wrapper: createWrapper(queryClient) },
    );
    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      Object.entries({
        ...changes,
        displayName: 'New Display Name',
        zimbraIsAdminAccount: 'FALSE',
        deleteAdministrationRights: [{ id: 'list-1' }],
      }).forEach(([field, value]) => result.current.form.setFieldValue(field, value));
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    expect(mockCreateSnackbar.mock.calls).toEqual([[{ severity: 'error', label }]]);
    const { mutateAsync: modify } = mockUseModifyAccountAttributes.mock.results[0].value;
    expect(modify).not.toHaveBeenCalled();
    const { mutateAsync: removeMember } = mockUseRemoveDistributionListMember.mock.results[0].value;
    expect(removeMember).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('saves every change once the invalid field is corrected', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );
    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('displayName', 'New Display Name');
      result.current.form.setFieldValue('mobile', '+39 abc');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });
    act(() => {
      result.current.form.setFieldValue('mobile', '+39 333');
    });
    await act(async () => {
      await result.current.form.handleSubmit();
    });

    const { mutateAsync: modify } = mockUseModifyAccountAttributes.mock.results[0].value;
    expect(modify.mock.calls).toEqual([
      [{ id: 'acc-1', modifiedData: { displayName: 'New Display Name', mobile: '+39 333' } }],
    ]);
  });

  it('skips resetting the form from fresh data while the form is touched', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const detail = createDetail();
    mockUseAccountDetail.mockReturnValue({ data: detail });
    mockUseIsAdvanced.mockReturnValue(false);

    const { result, rerender } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('sn', 'ChangedByUser');
    });
    expect(result.current.form.state.isTouched).toBe(true);

    mockUseIsAdvanced.mockReturnValue(true);
    rerender();

    expect(result.current.form.state.values.sn).toBe('ChangedByUser');
  });

  it('resets the form to the last saved values via resetToSaved', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.form.setFieldValue('sn', 'DirtyName');
    });
    expect(result.current.form.state.values.sn).toBe('DirtyName');

    act(() => {
      result.current.resetToSaved();
    });

    expect(result.current.form.state.values.sn).toBe('Doe');
  });

  it('refetches account grants via refetchGrants', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const refetch = vi.fn();
    mockUseAccountGrants.mockReturnValue({ data: undefined, refetch });

    const { result } = renderHook(
      () => useAccountFormProvider({ account, onSaved, onDomainRenamed }),
      { wrapper: createWrapper(queryClient) },
    );

    await waitFor(() => expect(result.current.savedValues.sn).toBe('Doe'));

    act(() => {
      result.current.refetchGrants();
    });

    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
