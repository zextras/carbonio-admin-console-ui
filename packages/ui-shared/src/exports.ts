/*
 * SPDX-FileCopyrightText: 2025 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
export type { Account, AccountSettings } from '../types/account';
export type {
  AppRoute,
  AppRouteData,
  AppRouteDescriptor,
  AppState,
  AppView,
  AppViewComponentProps,
  BadgeInfo,
  CarbonioModule,
  PanelMode,
  PrimaryAccessoryView,
  PrimaryAccessoryViewProps,
  PrimaryBarComponentProps,
  PrimaryBarView,
  Right,
  SecondaryAccessoryView,
  SecondaryBarComponentProps,
  SecondaryBarView,
  UtilityBarComponentProps,
  UtilityView,
} from '../types/apps';
export type {
  Action,
  ActionFactory,
  ActionMap,
  AnyFunction,
  IntegrationsState,
} from '../types/integrations';
export type { II18nFactory } from '../types/misc';
export type { ThemeExtension } from '../types/theme';
export type { ResponsiveContainerOptions } from './hooks/responsive-container';
export type { Breakpoint } from './hooks/use-breakpoint';
export { default as I18nFactory } from './i18n/i18n-factory';
export type { ConfigAttribute } from './react-query/use-modify-config';
export type {
  BackupAccountItem,
  GetBackupAccountsParams,
  GetBackupAccountsResult,
  ParsedBackupAccounts,
  RestoreAccountBody,
  RestoreAccountRawResponse,
} from './services/backup-account-service';
export type { BatchRequest } from './services/batch-service';
export type {
  SearchDomainsResponse,
  SoapAttribute,
  SoapEntity,
} from './services/domain-search-service';
export type { GetAccountSoapResponse, SoapAccount } from './services/get-account-service';
export type {
  ComputedLimit,
  GetCosQuotaRawResponse,
  GetCosQuotaResponse,
  LimitedComputedLimit,
  QuotaSource,
  UnlimitedComputedLimit,
} from './services/get-cos-quota';
export type {
  LicenseV1AssignedSeatItem,
  LicenseV1BundleItem,
  LicenseV1Error,
  LicenseV1Info,
  LicenseV1IspInfo,
  LicenseV1MaintenanceStatus,
  LicenseV1MeteredInfo,
  LicenseV1PerpetualInfo,
  LicenseV1RegularInfo,
  LicenseV1Result,
  LicenseV1SeatItem,
  LicenseV1SeatStatus,
  LicenseV1Status,
  LicenseV1TrialInfo,
  LicenseV1Type,
} from './services/license-info-service';
export type { LicenseV1Feature } from './utils/license-v1-features';
import type { AppRouteDescriptor, CarbonioModule } from '../types';
import { getAppContext, registerApp } from './apps/loader';

export * from './color-scheme/color-scheme';
export * from './color-scheme/use-color-scheme';
export * from './constants/route-ids';
import {
  ACTION_TYPES,
  BASENAME,
  CARBONIO_ADMIN_DOCUMENTATION_URL_ATTRIBUTE,
  CARBONIO_CE_ADMIN_DOCUMENTATION_URL,
  CARBONIO_HELP_ADMIN_URL,
  CARBONIO_HELP_ADVANCED_URL,
  CARBONIO_LOGO_URL,
  CONFIG,
  CONTENT,
  DEFAULT_ADVANCED_DOCUMENTATION_URL,
  FORUM_URL,
  LOCAL_STORAGE_LAST_PRIMARY_KEY,
  LOGIN_V3_CONFIG_PATH,
  OPEN_TICKET_URL,
  SCALING_LIMIT,
  SCALING_OPTIONS,
  SEND_FEEDBACK_URL,
  SHELL_APP_ID,
  TRUE,
  ZIMBRA_ADMIN_URN,
} from './constants';
import { buildPath, replaceHistory, useCurrentRoute, useRelativePathname } from './history/hooks';
import { getResponsiveContainerStyle, getResponsiveMaxWidth } from './hooks/responsive-container';
import { useBreakpoint } from './hooks/use-breakpoint';
import { useDebouncedValue } from './hooks/use-debounced-value';
import { useLocalStorage } from './hooks/use-local-storage';
import { useMediaQuery } from './hooks/use-media-query';
import { useNewSubscriptionFeatureFlag } from './hooks/use-new-subscription-feature-flag';
import {
  type CloseSnackbarFn,
  type CreateSnackbarFn,
  type CreateSnackbarFnArgs,
  SnackbarManagerContext,
  useSnackbar,
} from './hooks/useSnackbar';
import {
  fetchExternalSoap,
  getSoapFetchRequest,
  postSoapFetchRequest,
  soapFetch,
} from './network/fetch';
import { getAccount } from './network/get-account';
import { loginConfig } from './network/login-config';
import { logout } from './network/logout';
import { queryClient, ReactQueryProvider } from './providers/react-query-provider';
import { useUserAccount, useUserAccounts, useUserSettings } from './react-query/use-account';
import { useBackupServers } from './react-query/use-backup-servers';
import { useAllConfig, useConfigAttribute } from './react-query/use-config';
import { useCosList } from './react-query/use-cos-list';
import { cosQuotaQueryKey, useCosQuota } from './react-query/use-cos-quota';
import { domainByIdKey, useDomainById } from './react-query/use-domain-by-id';
import { useDomainInformation } from './react-query/use-domain-information';
import { useDomainSearch } from './react-query/use-domain-search';
import {
  useGlobalCarbonioSendAnalytics,
  useGlobalSettings,
} from './react-query/use-global-settings';
import { queryFnIsAdvancedSupported, useIsAdvanced } from './react-query/use-is-advanced-supported';
import { useLastLoginTimestamp } from './react-query/use-last-login';
import { useLicenseV1Feature } from './react-query/use-license-v1-feature';
import {
  LicenseV1QueryError,
  licenseV1QueryKeys,
  useLicenseV1Info,
} from './react-query/use-license-v1-info';
import { useMailstoreServers } from './react-query/use-mailstore-servers';
import { modifyConfigAttributes, useModifyConfig } from './react-query/use-modify-config';
import {
  type Notification,
  notificationsQueryKeys,
  useAllNotifications,
  useReadUnreadNotification,
} from './react-query/use-notifications';
import {
  getAllRights,
  getRights,
  useCurrentUserRights,
  useHasAllRights,
} from './react-query/use-rights';
import { useServerVersion } from './react-query/use-server-version';
import { useAllServers, useMtaServers } from './react-query/use-servers';
import {
  type Feature,
  invalidateLicenseQuery,
  type LicenseInfo,
  type LicenseResponse,
  type LicenseSubType,
  type LicenseType,
  type MaintenanceStatus,
  useActivateLicense,
  useRemoveLicense,
  useVersion,
} from './react-query/use-subscription';
import { fetchAccountSettings } from './services/account-api';
import {
  doRestoreOnNewAccount,
  getBackupAccounts,
  parseBackupAccountsResponse,
} from './services/backup-account-service';
import { batchService } from './services/batch-service';
import {
  type CosAttribute,
  type CosEntry,
  getCosGeneralInformation,
  type GetCosResponse,
} from './services/cos-general-information-service';
import { getDomainList } from './services/domain-search-service';
import { flushCache } from './services/flush-cache-service';
import { fetchAccount } from './services/get-account-service';
import {
  type CoreAttributeRequest,
  type CoreAttributeValue,
  getCoreAttributes,
  type GetCoreAttributesResponse,
} from './services/get-core-attributes';
import { getCosQuota } from './services/get-cos-quota';
import { getDomainInformation } from './services/get-domain-information';
import { fetchLicenseV1Info } from './services/license-info-service';
import { getAllNotifications, readUnreadNotification } from './services/notification-service';
import { getCosList } from './services/search-cos-service';
import {
  type DirectoryAttribute,
  type DirectoryEntry,
  type DomainDirectories,
  searchDirectory,
  type SearchDomainDirectories,
} from './services/search-directory-service';
import { setCoreAttributes } from './services/set-core-attributes';
import { useDetailViewMaxWidth, usePrimaryBarState } from './shell/hooks';
import { getApp, getShell, useAppList, useAppRoutes, useModuleCrumbMenu } from './store/app/hooks';
import { useAppStore } from './store/app/store';
import { normalizeRoute } from './store/app/utils';
import { useBridge, useContextBridge } from './store/context-bridge';
import { getLocale } from './store/i18n/hooks';
import { useI18nStore } from './store/i18n/store';
import { useActions } from './store/integrations/hooks';
import { useIntegrationsStore } from './store/integrations/store';
import { useLoginConfigStore } from './store/login/store';
import { useStickyBarStore } from './store/shared/sticky-bar';
import { useUtilityBarStore } from './utility-bar/store';
import {
  buildSearchFilterQuery,
  COS_SEARCH_ATTRIBUTES,
  DOMAIN_SEARCH_ATTRIBUTES,
  escapeLdapFilterValue,
  joinLdapFragments,
  MAILBOX_SEARCH_ATTRIBUTES,
  statusFilterToLdap,
} from './utils/ldap-search-filter';
import {
  isSameOriginUrlOutsideProxyAllowlist,
  PROXY_EMBEDDED_RESOURCE_ALLOWLIST_PREFIXES,
} from './utils/proxy-asset-allowlist';
import { isUnlimitedQuantity } from './utils/quantity';
import { enumFilterValues, resolveTableStatus } from './utils/table-status';
import { isValidDecimalInput } from './utils/validators';

// Default fallback pkg for when app context cannot be determined
const defaultPkg: Pick<CarbonioModule, 'name' | 'priority' | 'icon'> = {
  name: 'carbonio-admin-ui',
  priority: 99,
  icon: 'List',
};

// Determine which app is calling by inspecting the call stack
function getCallerPkg(): Pick<CarbonioModule, 'name' | 'priority' | 'icon'> {
  const stack = new Error().stack;
  if (!stack) {
    return defaultPkg;
  }

  // The stack format varies by browser/runtime, but typically includes file paths
  // Look for apps/admin-ui-{name}/ pattern in the stack
  const match = stack.match(/apps[\\/]+admin-ui-((?:[^\\/]+))[\\/]+/);
  if (match) {
    const appName = match[1];
    const packageName = `@zextras/admin-ui-${appName}`;
    const appContext = getAppContext(packageName);

    if (appContext) {
      return {
        name: appContext.name,
        priority: appContext.priority,
        icon: appContext.icon,
      };
    }
  }

  return defaultPkg;
}

/**
 * Registers an app route.
 *
 * `route` is the raw, app-declared segment (e.g. `'storage'`). The store derives the full URL
 * `path` by prefixing it with `primarybarSection.id` when a section is provided — so
 * `primarybarSection.id` is BOTH the primary-bar grouping key AND the URL prefix
 * (e.g. section `'manage'` + route `'storage'` → mounted at `/manage/storage`).
 *
 * See {@link AppRoute} for the stored shape (`route` raw + `path` prefixed).
 */
const addRoute = (route: Partial<AppRouteDescriptor>) =>
  useAppStore.getState().setters.addRoute(normalizeRoute(route, getCallerPkg()));
const removeRoute = (routeId: string) => useAppStore.getState().setters.removeRoute(routeId);
const registerActions = useIntegrationsStore.getState().registerActions;

export {
  ACTION_TYPES,
  addRoute,
  BASENAME,
  batchService,
  buildPath,
  buildSearchFilterQuery,
  CARBONIO_ADMIN_DOCUMENTATION_URL_ATTRIBUTE,
  CARBONIO_CE_ADMIN_DOCUMENTATION_URL,
  CARBONIO_HELP_ADMIN_URL,
  CARBONIO_HELP_ADVANCED_URL,
  CARBONIO_LOGO_URL,
  CONFIG,
  CONTENT,
  COS_SEARCH_ATTRIBUTES,
  cosQuotaQueryKey,
  DEFAULT_ADVANCED_DOCUMENTATION_URL,
  DOMAIN_SEARCH_ATTRIBUTES,
  domainByIdKey,
  doRestoreOnNewAccount,
  enumFilterValues,
  escapeLdapFilterValue,
  fetchAccount,
  fetchAccountSettings,
  fetchExternalSoap,
  fetchLicenseV1Info,
  flushCache,
  FORUM_URL,
  getAccount,
  getAllNotifications,
  getAllRights,
  getApp,
  getBackupAccounts,
  getCoreAttributes,
  getCosGeneralInformation,
  getCosList,
  getCosQuota,
  getDomainInformation,
  getDomainList,
  getLocale,
  getResponsiveContainerStyle,
  getResponsiveMaxWidth,
  getRights,
  getShell,
  getSoapFetchRequest,
  invalidateLicenseQuery,
  isSameOriginUrlOutsideProxyAllowlist,
  isUnlimitedQuantity,
  isValidDecimalInput,
  joinLdapFragments,
  LicenseV1QueryError,
  licenseV1QueryKeys,
  LOCAL_STORAGE_LAST_PRIMARY_KEY,
  LOGIN_V3_CONFIG_PATH,
  loginConfig,
  logout,
  MAILBOX_SEARCH_ATTRIBUTES,
  modifyConfigAttributes,
  normalizeRoute,
  notificationsQueryKeys,
  OPEN_TICKET_URL,
  parseBackupAccountsResponse,
  postSoapFetchRequest,
  PROXY_EMBEDDED_RESOURCE_ALLOWLIST_PREFIXES,
  queryClient,
  queryFnIsAdvancedSupported,
  ReactQueryProvider,
  readUnreadNotification,
  registerActions,
  registerApp,
  removeRoute,
  replaceHistory,
  resolveTableStatus,
  SCALING_LIMIT,
  SCALING_OPTIONS,
  searchDirectory,
  SEND_FEEDBACK_URL,
  setCoreAttributes,
  SHELL_APP_ID,
  SnackbarManagerContext,
  soapFetch,
  statusFilterToLdap,
  TRUE,
  useActions,
  useActivateLicense,
  useAllConfig,
  useAllNotifications,
  useAllServers,
  useAppList,
  useAppRoutes,
  useAppStore,
  useBackupServers,
  useBreakpoint,
  useBridge,
  useConfigAttribute,
  useContextBridge,
  useCosList,
  useCosQuota,
  useCurrentRoute,
  useCurrentUserRights,
  useDebouncedValue,
  useDetailViewMaxWidth,
  useDomainById,
  useDomainInformation,
  useDomainSearch,
  useGlobalCarbonioSendAnalytics,
  useGlobalSettings,
  useHasAllRights,
  useI18nStore,
  useIntegrationsStore,
  useIsAdvanced,
  useLastLoginTimestamp,
  useLicenseV1Feature,
  useLicenseV1Info,
  useLocalStorage,
  useLoginConfigStore,
  useMailstoreServers,
  useMediaQuery,
  useModifyConfig,
  useModuleCrumbMenu,
  useMtaServers,
  useNewSubscriptionFeatureFlag,
  usePrimaryBarState,
  useReadUnreadNotification,
  useRelativePathname,
  useRemoveLicense,
  useServerVersion,
  useSnackbar,
  useStickyBarStore,
  useUserAccount,
  useUserAccounts,
  useUserSettings,
  useUtilityBarStore,
  useVersion,
  ZIMBRA_ADMIN_URN,
};
export type {
  CloseSnackbarFn,
  CoreAttributeRequest,
  CoreAttributeValue,
  CosAttribute,
  CosEntry,
  CreateSnackbarFn,
  CreateSnackbarFnArgs,
  DirectoryAttribute,
  DirectoryEntry,
  DomainDirectories,
  GetCoreAttributesResponse,
  GetCosResponse,
  SearchDomainDirectories,
};
export type {
  Feature,
  LicenseInfo,
  LicenseResponse,
  LicenseSubType,
  LicenseType,
  MaintenanceStatus,
};
export type { Notification };

export * from './quota-notification';
