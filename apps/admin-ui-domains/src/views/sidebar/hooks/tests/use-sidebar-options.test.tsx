/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { renderHook } from '@testing-library/react';
import { describe, expect, it, Mock, vi } from 'vitest';

vi.mock('@zextras/ui-shared', () => ({
  getAllRights: vi.fn(),
  useAllConfig: vi.fn(() => ({ data: [] })),
  useBackupServers: vi.fn(() => ({ data: undefined })),
  useCurrentUserRights: vi.fn(() => ({ data: [] })),
  useIsAdvanced: vi.fn(() => false),
  useUserSettings: vi.fn(() => ({ attrs: { zimbraIsAdminAccount: 'TRUE' } })),
}));

vi.mock('../../../../services/use-can-view-domain-quota-report', () => ({
  useCanViewDomainQuotaReport: vi.fn(() => true),
}));

import {
  getAllRights,
  useAllConfig,
  useBackupServers,
  useCurrentUserRights,
  useIsAdvanced,
  useUserSettings,
} from '@zextras/ui-shared';

import { useCanViewDomainQuotaReport } from '../../../../services/use-can-view-domain-quota-report';
import { useSidebarOptions } from '../use-sidebar-options';

const useIsAdvancedMock = useIsAdvanced as unknown as Mock;
const useBackupServersMock = useBackupServers as unknown as Mock;
const useCurrentUserRightsMock = useCurrentUserRights as unknown as Mock;
const useAllConfigMock = useAllConfig as unknown as Mock;
const useUserSettingsMock = useUserSettings as unknown as Mock;
const useCanViewQuotaReportMock = useCanViewDomainQuotaReport as unknown as Mock;
const getAllRightsMock = getAllRights as unknown as Mock;

function renderOptionsHook({
  isDomainSelect = true,
  domainInformation = undefined,
}: {
  isDomainSelect?: boolean;
  domainInformation?: object;
} = {}) {
  const { result } = renderHook(() =>
    useSidebarOptions({ isDomainSelect, domainInformation: domainInformation as never }),
  );
  return result.current;
}

const RIGHTS_WITH_GLOBAL_CONFIG = [
  {
    type: 'config',
    all: [{ getAttrs: [{ all: true }] }],
  },
];

describe('useSidebarOptions', () => {
  describe('isAdvanced filtering', () => {
    it('should exclude advanced-only manage items when isAdvanced is false', () => {
      useIsAdvancedMock.mockReturnValue(false);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { manageOptions } = renderOptionsHook();

      const ids = manageOptions.map((i) => i.id);
      expect(ids).not.toContain('active_sync');
      expect(ids).not.toContain('restore_account');
      expect(ids).not.toContain('delegates_domain_admins');
      expect(ids).not.toContain('address_book');
    });

    it('should include all manage items when isAdvanced is true', () => {
      useIsAdvancedMock.mockReturnValue(true);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { manageOptions } = renderOptionsHook();

      const ids = manageOptions.map((i) => i.id);
      expect(ids).not.toContain('active_sync');
      expect(ids).toContain('address_book');
      expect(ids).toContain('restore_account');
      expect(ids).toContain('delegates_domain_admins');
    });

    it('should hide global-admin-only manage items for non-global admins even when isAdvanced is true', () => {
      useIsAdvancedMock.mockReturnValue(true);
      useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { manageOptions } = renderOptionsHook();

      const ids = manageOptions.map((i) => i.id);
      expect(ids).not.toContain('delegates_domain_admins');
      expect(ids).not.toContain('restore_account');
      expect(ids).toContain('address_book');

      useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'TRUE' } });
    });

    it('should exclude advanced-only detail items when isAdvanced is false', () => {
      useIsAdvancedMock.mockReturnValue(false);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { detailItems } = renderOptionsHook();

      const ids = detailItems.map((i) => i.id);
      expect(ids).not.toContain('whitelabel_settings');
      expect(ids).not.toContain('saml');
      expect(ids).not.toContain('2-factor-authentication');
    });

    it('should exclude advanced-only global items when isAdvanced is false', () => {
      useIsAdvancedMock.mockReturnValue(false);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { globalOptionsItems } = renderOptionsHook();

      const ids = globalOptionsItems.map((i) => i.id);
      expect(ids).not.toContain('global/whitelabel_settings');
      expect(ids).not.toContain('global/2fa');
      expect(ids).not.toContain('global/active_sync');
      expect(ids).not.toContain('global/address_book');
    });

    it('should show the quota detail item only on advanced to admins allowed to view the quota report', () => {
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      useCanViewQuotaReportMock.mockReturnValue(true);
      useIsAdvancedMock.mockReturnValue(true);
      expect(renderOptionsHook().detailItems.map((i) => i.id)).toContain('mailbox_quota');

      useIsAdvancedMock.mockReturnValue(false);
      expect(renderOptionsHook().detailItems.map((i) => i.id)).not.toContain('mailbox_quota');

      // a delegated admin without the domain quota right
      useIsAdvancedMock.mockReturnValue(true);
      useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'FALSE' } });
      useCanViewQuotaReportMock.mockReturnValue(false);
      expect(renderOptionsHook().detailItems.map((i) => i.id)).not.toContain('mailbox_quota');

      // a delegated admin granted the domain quota right
      useCanViewQuotaReportMock.mockReturnValue(true);
      expect(renderOptionsHook().detailItems.map((i) => i.id)).toContain('mailbox_quota');

      useUserSettingsMock.mockReturnValue({ attrs: { zimbraIsAdminAccount: 'TRUE' } });
    });
  });

  describe('backup gating', () => {
    it('should exclude restore_account from manage when backup module is disabled', () => {
      useIsAdvancedMock.mockReturnValue(true);
      useBackupServersMock.mockReturnValue({
        data: { backupModuleEnable: false, isBackupModuleLicensed: false },
      });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { manageOptions } = renderOptionsHook();

      expect(manageOptions.map((i) => i.id)).not.toContain('restore_account');
    });

    it('should include restore_account in manage when backup module is enabled', () => {
      useIsAdvancedMock.mockReturnValue(true);
      useBackupServersMock.mockReturnValue({
        data: { backupModuleEnable: true, isBackupModuleLicensed: true },
      });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { manageOptions } = renderOptionsHook();

      expect(manageOptions.map((i) => i.id)).toContain('restore_account');
    });
  });

  describe('isShowGlobalConfig', () => {
    it('should return true when rights include getAttrs with all=true', () => {
      useIsAdvancedMock.mockReturnValue(false);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: RIGHTS_WITH_GLOBAL_CONFIG });
      getAllRightsMock.mockReturnValue(RIGHTS_WITH_GLOBAL_CONFIG);

      const { isShowGlobalConfig } = renderOptionsHook();

      expect(isShowGlobalConfig).toBe(true);
    });

    it('should return false when there are no rights', () => {
      useIsAdvancedMock.mockReturnValue(false);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { isShowGlobalConfig } = renderOptionsHook();

      expect(isShowGlobalConfig).toBe(false);
    });
  });

  describe('isDomainSelect', () => {
    it('should set isSelected=true on manage items when a domain is selected', () => {
      useIsAdvancedMock.mockReturnValue(true);
      useBackupServersMock.mockReturnValue({ data: undefined });
      useAllConfigMock.mockReturnValue({ data: [] });
      useCurrentUserRightsMock.mockReturnValue({ data: [] });
      getAllRightsMock.mockReturnValue([]);

      const { manageOptions } = renderOptionsHook({ isDomainSelect: true });

      expect(manageOptions.every((i) => i.isSelected)).toBe(true);
    });
  });
});
