/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

/** Attributes requested for account SearchDirectory lists (Manage Accounts and Global Administrators). */
export const ACCOUNT_LIST_ATTRS =
  'displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraCreateTimestamp,zimbraMailQuota,zimbraNotes,mail';

/** LDAP type filters for account lists. Keep these in one place so the two admin lists classify the same way. */
export const ACCOUNT_TYPE_LDAP: Record<string, string> = {
  admin: '(&(zimbraIsAdminAccount=TRUE))',
  delegatedAdmin: '(&(zimbraIsDelegatedAdminAccount=TRUE)(!(zimbraIsAdminAccount=TRUE)))',
  external: '(&(zimbraIsExternalVirtualAccount=TRUE))',
  system: '(&(zimbraIsSystemAccount=TRUE))',
  normal:
    '(&(!(zimbraIsAdminAccount=TRUE))(!(zimbraIsDelegatedAdminAccount=TRUE))(!(zimbraIsSystemAccount=TRUE))(!(zimbraIsExternalVirtualAccount=TRUE)))',
};
