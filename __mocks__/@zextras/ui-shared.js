/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { vi } from 'vitest';

export {
  fetchExternalSoap,
  getSoapFetchRequest,
  postSoapFetchRequest,
  soapFetch,
} from '@zextras/ui-shared';

// Real implementations, imported via relative path so the project-wide
// '@zextras/ui-shared' alias does not resolve back to this mock file.
export { SnackbarManagerContext } from '../../packages/ui-shared/src/hooks/useSnackbar/snackbar-context';
export {
  getFirstInvalidQuotaNotificationField,
  getSavedQuotaNotification,
  isQuotaNotificationChanged,
  saveQuotaNotificationDraft,
  validateQuotaNotification,
} from '../../packages/ui-shared/src/quota-notification/quota-notification-draft';
export {
  QUOTA_NOTIFICATION_FIELD_MAX_LENGTH,
  truncateToCodePoints,
} from '../../packages/ui-shared/src/quota-notification/quota-notification-validation';
export { cosQuotaQueryKey, useCosQuota } from '../../packages/ui-shared/src/react-query/use-cos-quota';
export { modifyConfigAttributes,useModifyConfig } from '../../packages/ui-shared/src/react-query/use-modify-config';
export {
  doRestoreOnNewAccount,
  getBackupAccounts,
  parseBackupAccountsResponse,
} from '../../packages/ui-shared/src/services/backup-account-service';
export { batchService } from '../../packages/ui-shared/src/services/batch-service';
export { getDomainList } from '../../packages/ui-shared/src/services/domain-search-service';
export { fetchAccount } from '../../packages/ui-shared/src/services/get-account-service';
export { getCosQuota } from '../../packages/ui-shared/src/services/get-cos-quota';
export {
  fetchExternalSoap,
  getSoapFetchRequest,
  postSoapFetchRequest,
  soapFetch,
} from '@zextras/ui-shared';

export const useDomainInformation = vi.fn();
export const DASHBOARD_ROUTE_ID = 'dashboard';
export const addRoute = vi.fn();
export const removeRoute = vi.fn();
export const registerActions = vi.fn();
export const useUserAccount = vi.fn();
export const useUserAccounts = vi.fn();
export const useUserSettings = vi.fn();
export const useLastLoginTimestamp = vi.fn(() => ({ data: undefined }));
export const useModuleCrumbMenu = vi.fn(() => []);
export const getIntegratedFunction = vi.fn();
export const usePrimaryBarState = vi.fn();
export const useAllConfig = vi.fn();
export const useIsAdvanced = vi.fn();
export const useHasAllRights = vi.fn();
export const useIntegratedComponent = vi.fn();
export const useCurrentUserRights = vi.fn();
export const replaceHistory = vi.fn();
export const getRoutes = vi.fn(() => []);
export const useRoutes = vi.fn(() => []);
export const useContextBridge = vi.fn();
export const queryClient = vi.fn();
export const useDebouncedValue = vi.fn((value) => value);
export const useLocalStorage = vi.fn((_key, initialValue) => [initialValue, vi.fn()]);
export const useNewSubscriptionFeatureFlag = vi.fn(() => false);
export const useBreakpoint = vi.fn(() => 'xl');
export const getResponsiveContainerStyle = vi.fn(() => ({}));
export const useLicenseV1Info = vi.fn();
export const useLicenseV1Feature = vi.fn(() => ({ data: false }));
export const useDomainSearch = vi.fn(() => ({
  data: undefined,
  isFetching: false,
  isPending: false,
  isError: false,
  error: null,
}));
