/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { getQueryClient, setupBrowserTest } from 'admin-ui-test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { globalLoginAsEnabledQueryKey } from '../../../services/get-global-login-as-enabled';
import { getUserLoginAsQueryKey } from '../../../services/get-user-login-as';

const mockGetAccountMembershipRequest = vi.hoisted(() => vi.fn());
const mockGetInitializedDomains = vi.hoisted(() => vi.fn());
const mockSearchDirectory = vi.hoisted(() => vi.fn());
const mockAddDistributionListMember = vi.hoisted(() => vi.fn());
const mockRemoveDistributionListMember = vi.hoisted(() => vi.fn());
const mockGetLoginAs = vi.hoisted(() => vi.fn());
const mockAddLoginAs = vi.hoisted(() => vi.fn());
const mockDeleteLoginAs = vi.hoisted(() => vi.fn());
const mockGetGlobalLoginAsEnabled = vi.hoisted(() => vi.fn());

vi.mock('../../../services/get-account-membership', () => ({
  getAccountMembershipRequest: mockGetAccountMembershipRequest,
}));
vi.mock('../../../services/get-initialized-domains', () => ({
  getInitializedDomains: mockGetInitializedDomains,
}));
vi.mock('../../../services/distribution-list-member', () => ({
  addDistributionListMember: mockAddDistributionListMember,
  removeDistributionListMember: mockRemoveDistributionListMember,
}));
vi.mock('../../../services/login-as', () => ({
  getLoginAs: mockGetLoginAs,
  addLoginAs: mockAddLoginAs,
  deleteLoginAs: mockDeleteLoginAs,
}));
vi.mock('../../../services/get-global-login-as-enabled', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../services/get-global-login-as-enabled')>()),
  getGlobalLoginAsEnabled: mockGetGlobalLoginAsEnabled,
}));
vi.mock('@zextras/ui-shared', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@zextras/ui-shared')>()),
  searchDirectory: mockSearchDirectory,
}));

import { EditAccountAdministrationSection } from '../administration-section';
import { AccountFormTestProvider } from './account-form-test-provider';

const LOGIN_AS_USER_LABEL = 'Show "Login as user"';

const ADMIN_GROUP_DL = {
  id: 'dl-1',
  name: 'zextras-admins__zextras.com',
  a: [
    { n: 'zimbraIsAdminGroup', _content: 'TRUE' },
    { n: 'displayName', _content: 'Zextras Admins' },
  ],
};

function setupTest(): ReturnType<typeof getQueryClient> {
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });
  queryClient.setQueryData(['account', 'settings'], {
    attrs: { zimbraIsAdminAccount: 'TRUE' },
  });
  queryClient.setQueryData(['account', 'info'], { id: 'acc-1', name: 'jane@example.com' });
  queryClient.setQueryData(globalLoginAsEnabledQueryKey, true);
  queryClient.setQueryData(getUserLoginAsQueryKey, false);

  setupBrowserTest(
    <AccountFormTestProvider
      values={{
        zimbraId: 'acc-1',
        name: 'jane@example.com',
        zimbraIsAdminAccount: 'FALSE',
        zimbraIsDelegatedAdminAccount: 'TRUE',
        loginAs: false,
      }}
    >
      <EditAccountAdministrationSection />
    </AccountFormTestProvider>,
    { queryClient },
  );
  return queryClient;
}

function setupGlobalAdminTest(): void {
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });
  queryClient.setQueryData(['account', 'settings'], {
    attrs: { zimbraIsAdminAccount: 'TRUE' },
  });
  queryClient.setQueryData(globalLoginAsEnabledQueryKey, true);
  setupBrowserTest(
    <AccountFormTestProvider
      values={{
        zimbraId: 'acc-1',
        name: 'jane@example.com',
        zimbraIsAdminAccount: 'TRUE',
        zimbraIsDelegatedAdminAccount: 'FALSE',
        loginAs: false,
      }}
    >
      <EditAccountAdministrationSection />
    </AccountFormTestProvider>,
    { queryClient },
  );
}

function setupNonGlobalAdminTest(): void {
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });
  queryClient.setQueryData(['account', 'settings'], {
    attrs: { zimbraIsAdminAccount: 'FALSE' },
  });
  queryClient.setQueryData(globalLoginAsEnabledQueryKey, true);
  setupBrowserTest(
    <AccountFormTestProvider
      values={{
        zimbraId: 'acc-1',
        name: 'jane@example.com',
        zimbraIsAdminAccount: 'FALSE',
        zimbraIsDelegatedAdminAccount: 'TRUE',
        loginAs: true,
      }}
    >
      <EditAccountAdministrationSection />
    </AccountFormTestProvider>,
    { queryClient },
  );
}

function setupPromotableAccountTest(): void {
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });
  queryClient.setQueryData(['account', 'settings'], {
    attrs: { zimbraIsAdminAccount: 'TRUE' },
  });
  queryClient.setQueryData(globalLoginAsEnabledQueryKey, true);
  setupBrowserTest(
    <AccountFormTestProvider
      values={{
        zimbraId: 'acc-1',
        name: 'jane@example.com',
        zimbraIsAdminAccount: 'FALSE',
        zimbraIsDelegatedAdminAccount: 'FALSE',
        loginAs: false,
      }}
    >
      <EditAccountAdministrationSection />
    </AccountFormTestProvider>,
    { queryClient },
  );
}

function setupGlobalAdminWithLoginAsTest(): void {
  const queryClient = getQueryClient();
  queryClient.setQueryData(['advanced-supported'], { supported: true });
  queryClient.setQueryData(['account', 'settings'], {
    attrs: { zimbraIsAdminAccount: 'TRUE' },
  });
  queryClient.setQueryData(globalLoginAsEnabledQueryKey, true);
  setupBrowserTest(
    <AccountFormTestProvider
      values={{
        zimbraId: 'acc-1',
        name: 'jane@example.com',
        zimbraIsAdminAccount: 'TRUE',
        zimbraIsDelegatedAdminAccount: 'FALSE',
        loginAs: true,
      }}
    >
      <EditAccountAdministrationSection />
    </AccountFormTestProvider>,
    { queryClient },
  );
}

describe('EditAccountAdministrationSection (browser)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAccountMembershipRequest.mockResolvedValue({
      dl: [
        ADMIN_GROUP_DL,
        // non-admin group: filtered out of the rights table
        { id: 'dl-2', name: 'plain-group__zextras.com', a: [] },
        // indirect membership (via): filtered out
        {
          id: 'dl-3',
          name: 'nested__zextras.com',
          via: 'parent-dl',
          a: [{ n: 'zimbraIsAdminGroup', _content: 'TRUE' }],
        },
      ],
    });
    mockGetInitializedDomains.mockResolvedValue({
      searchTotal: 1,
      domain: [{ id: 'domain-1', name: 'zextras.com' }],
    });
    mockSearchDirectory.mockResolvedValue({ dl: [ADMIN_GROUP_DL] });
    mockAddDistributionListMember.mockResolvedValue({});
    mockRemoveDistributionListMember.mockResolvedValue({});
    mockGetLoginAs.mockResolvedValue(false);
    mockAddLoginAs.mockResolvedValue(undefined);
    mockDeleteLoginAs.mockResolvedValue(undefined);
    mockGetGlobalLoginAsEnabled.mockResolvedValue(true);
  });

  it('stages the Login as user change for confirmation through Save', async () => {
    setupTest();

    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).not.toBeChecked();
    await expect.element(loginAsSwitch).toBeEnabled();
    await loginAsSwitch.click();

    await expect.element(loginAsSwitch).toBeChecked();
    // one call on mount, one before the toggle
    expect(mockGetGlobalLoginAsEnabled).toHaveBeenCalledTimes(2);
    expect(mockAddLoginAs).not.toHaveBeenCalled();
    expect(mockDeleteLoginAs).not.toHaveBeenCalled();
  });

  it('re-checks the global parameter on every Login as user toggle', async () => {
    setupTest();

    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).toBeEnabled();
    await loginAsSwitch.click();
    await expect.element(loginAsSwitch).toBeChecked();
    await expect.element(loginAsSwitch).toBeEnabled();
    await loginAsSwitch.click();
    await expect.element(loginAsSwitch).not.toBeChecked();

    // one call on mount, one before each toggle
    expect(mockGetGlobalLoginAsEnabled).toHaveBeenCalledTimes(3);
  });

  it('fetches the global parameter when the section opens even if it is cached', async () => {
    setupTest();

    await expect.poll(() => mockGetGlobalLoginAsEnabled.mock.calls.length).toBe(1);
    await expect
      .element(page.getByRole('switch', { name: LOGIN_AS_USER_LABEL }))
      .toBeVisible();
  });

  it('hides Login as user when the parameter fetched on open is disabled', async () => {
    mockGetGlobalLoginAsEnabled.mockResolvedValue(false);
    setupTest();

    await expect.poll(() => mockGetGlobalLoginAsEnabled.mock.calls.length).toBe(1);
    await expect
      .element(page.getByRole('switch', { name: LOGIN_AS_USER_LABEL }))
      .not.toBeInTheDocument();
  });

  it('does not toggle and hides Login as user when it was disabled globally meanwhile', async () => {
    mockGetGlobalLoginAsEnabled.mockResolvedValueOnce(true).mockResolvedValue(false);
    setupTest();

    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).toBeEnabled();
    await loginAsSwitch.click();

    await expect
      .element(page.getByText('"Login as user" has been disabled globally'))
      .toBeVisible();
    await expect.element(loginAsSwitch).not.toBeInTheDocument();
  });

  it('does not toggle Login as user when the global parameter check fails', async () => {
    mockGetGlobalLoginAsEnabled
      .mockResolvedValueOnce(true)
      .mockRejectedValue(new Error('Service error'));
    setupTest();

    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).toBeEnabled();
    await loginAsSwitch.click();

    await expect.element(page.getByText('Service error')).toBeVisible();
    await expect.element(loginAsSwitch).not.toBeChecked();
  });

  it('hides and clears Login as user when the last admin role is removed', async () => {
    setupTest();

    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).toBeEnabled();
    await loginAsSwitch.click();
    await expect.element(loginAsSwitch).toBeChecked();

    await page.getByRole('switch', { name: 'Delegated administration' }).click();
    await expect.element(loginAsSwitch).not.toBeInTheDocument();

    await page.getByRole('switch', { name: 'Delegated administration' }).click();
    await expect.element(page.getByRole('switch', { name: LOGIN_AS_USER_LABEL })).not.toBeChecked();
  });

  it('enables Global administration and stages existing admin-group rights for removal', async () => {
    setupPromotableAccountTest();

    const globalAdminSwitch = page.getByRole('switch', { name: 'Global administration' });
    await expect.element(globalAdminSwitch).not.toBeChecked();
    await expect
      .element(page.getByRole('switch', { name: 'Delegated administration' }))
      .toBeVisible();

    await globalAdminSwitch.click();

    await expect.element(globalAdminSwitch).toBeChecked();
    // Delegated administration row is hidden once the account becomes a global admin.
    await expect
      .element(page.getByRole('switch', { name: 'Delegated administration' }))
      .not.toBeInTheDocument();
  });

  it('disables Global administration and resets Login as user when delegated administration was not retained', async () => {
    setupGlobalAdminWithLoginAsTest();

    const globalAdminSwitch = page.getByRole('switch', { name: 'Global administration' });
    await expect.element(globalAdminSwitch).toBeChecked();
    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).toBeChecked();

    await globalAdminSwitch.click();

    await expect.element(globalAdminSwitch).not.toBeChecked();
    // Neither admin role remains, so the Login as user row is hidden and its value was reset.
    await expect.element(page.getByRole('switch', { name: LOGIN_AS_USER_LABEL })).not.toBeInTheDocument();
  });

  it('keeps the Login as user row stable when delegated administration is hidden', async () => {
    setupGlobalAdminTest();

    await expect
      .element(page.getByRole('switch', { name: 'Delegated administration' }))
      .not.toBeInTheDocument();
    const loginAsSwitch = page.getByRole('switch', { name: LOGIN_AS_USER_LABEL });
    await expect.element(loginAsSwitch).toBeVisible();
    const loginAsRow = (await loginAsSwitch.element()).closest('div');
    expect(loginAsRow).not.toBeNull();
  });

  it('hides Login as user from authenticated users who are not global admins', async () => {
    setupNonGlobalAdminTest();

    await expect
      .element(page.getByRole('switch', { name: LOGIN_AS_USER_LABEL }))
      .not.toBeInTheDocument();
  });

  it('hides Login as user when global loginAsUserDisabled is true', async () => {
    mockGetGlobalLoginAsEnabled.mockResolvedValue(false);
    const queryClient = getQueryClient();
    queryClient.setQueryData(['advanced-supported'], { supported: true });
    queryClient.setQueryData(['account', 'settings'], {
      attrs: { zimbraIsAdminAccount: 'TRUE' },
    });
    queryClient.setQueryData(globalLoginAsEnabledQueryKey, false);
    setupBrowserTest(
      <AccountFormTestProvider
        values={{
          zimbraId: 'acc-1',
          name: 'jane@example.com',
          zimbraIsAdminAccount: 'TRUE',
          zimbraIsDelegatedAdminAccount: 'FALSE',
          loginAs: true,
        }}
      >
        <EditAccountAdministrationSection />
      </AccountFormTestProvider>,
      { queryClient },
    );

    await expect
      .element(page.getByRole('switch', { name: LOGIN_AS_USER_LABEL }))
      .not.toBeInTheDocument();
  });

  it('loads admin-group memberships into the rights table (via and non-admin filtered)', async () => {
    setupTest();

    await expect.element(page.getByText('Roles')).toBeVisible();
    await expect.element(page.getByText('zextras-adminszextras.com')).toBeVisible();
    await expect.element(page.getByText('plain-groupzextras.com')).not.toBeInTheDocument();
    await expect.element(page.getByText('nestedzextras.com')).not.toBeInTheDocument();
  });

  it('names the rights table after its section title', async () => {
    setupTest();

    await expect
      .element(
        page.getByRole('table', {
          name: 'This account has Administration rights for',
          exact: true,
        }),
      )
      .toBeVisible();
  });

  it('fetches admin groups for a picked domain and grants the right on Add', async () => {
    setupTest();

    // open the domain dropdown (initial empty-search domain list) and pick one
    const domainInput = page.getByRole('combobox', { name: /^domain$/i });
    await vi.waitFor(() => expect.element(domainInput).toBeVisible());
    await domainInput.click();
    await page.getByText('zextras.com', { exact: true }).click();
    await expect.element(domainInput).toHaveValue('zextras.com');

    // admin groups for the domain load into the rights select
    await page
      .getByText(/rights \(access control lists\)/i)
      .first()
      .click();
    await page.getByText('Zextras Admins').click();

    await page.getByRole('button', { name: /^add$/i }).click();

    expect(mockSearchDirectory).toHaveBeenCalledWith(
      expect.objectContaining({ domainName: 'zextras.com', query: 'zimbraIsAdminGroup=TRUE' }),
    );
    expect(mockAddDistributionListMember).toHaveBeenCalledWith(
      { n: 'id', _content: 'dl-1' },
      { n: 'dlm', _content: 'jane@example.com' },
    );
  });

  it('removes the selected right', async () => {
    setupTest();

    const row = page.getByText('zextras-adminszextras.com');
    await row.click();

    const removeButton = page.getByRole('button', { name: /^remove$/i });
    await expect.element(removeButton).toBeEnabled();
    await removeButton.click();

    expect(mockRemoveDistributionListMember).toHaveBeenCalledWith(
      { n: 'id', _content: 'dl-1' },
      { n: 'dlm', _content: 'jane@example.com' },
    );
  });
});
