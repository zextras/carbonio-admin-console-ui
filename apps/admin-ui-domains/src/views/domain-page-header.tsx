/*
 * SPDX-FileCopyrightText: 2025 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  buildSectionMenu,
  getSegmentAfterBase,
  PageHeader,
  type SectionRoute,
} from '@zextras/ui-components';
import { useDomainById } from '@zextras/ui-shared';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';

import {
  ACCOUNTS,
  ACTIVE_SYNC,
  AUTHENTICATION,
  CREATE_NEW_DOMAIN_ROUTE_ID,
  DELEGATES_DOMAIN_ADMINS,
  DISCLAIMER,
  DISTRIBUTION_LIST,
  DOMAINS_ROUTE_ID,
  EDIT_ROUTE,
  GAL,
  GENERAL_SETTINGS,
  GLOBAL_ROUTE,
  MANAGE,
  RESOURCES,
  RESTORE_ACCOUNT,
  SAML,
  TWO_FACTOR_AUTHENTICATION,
  VIRTUAL_HOSTS,
  WHITELABEL_SETTINGS,
} from '../constants';
import { useAccountDetail } from '../services/use-account-detail';
import { GLOBAL_SECTION_ROUTES } from './global-section-routes';

const DOMAIN_DETAIL_SECTIONS: Array<SectionRoute> = [
  { id: ACCOUNTS, labelKey: 'label.accounts', labelDefault: 'Accounts' },
  {
    id: DELEGATES_DOMAIN_ADMINS,
    labelKey: 'label.delegates_domain_admins',
    labelDefault: 'Delegated Domain Admins',
  },
  { id: DISTRIBUTION_LIST, labelKey: 'label.distribution_list', labelDefault: 'Distribution List' },
  { id: RESOURCES, labelKey: 'label.resources', labelDefault: 'Resources' },
  { id: ACTIVE_SYNC, labelKey: 'label.active_sync', labelDefault: 'ActiveSync' },
  { id: RESTORE_ACCOUNT, labelKey: 'label.restore_account', labelDefault: 'Restore Account' },
  { id: GENERAL_SETTINGS, labelKey: 'label.general_settings', labelDefault: 'General Settings' },
  { id: GAL, labelKey: 'label.global_address_list', labelDefault: 'Global Address List' },
  { id: AUTHENTICATION, labelKey: 'label.authentication', labelDefault: 'Authentication' },
  {
    id: VIRTUAL_HOSTS,
    labelKey: 'label.virtual_hosts_and_certificates',
    labelDefault: 'Virtual Hosts & Certificate',
  },
  {
    id: WHITELABEL_SETTINGS,
    labelKey: 'label.whitelabel_settings',
    labelDefault: 'Whitelabel Settings',
  },
  {
    id: TWO_FACTOR_AUTHENTICATION,
    labelKey: 'label.2-factor-authentication',
    labelDefault: '2-Factor-Authentication',
  },
  { id: SAML, labelKey: 'label.saml', labelDefault: 'SAML' },
  { id: DISCLAIMER, labelKey: 'label.disclaimer', labelDefault: 'Disclaimer' },
];

const NON_DOMAIN_SEGMENTS = new Set([GLOBAL_ROUTE, CREATE_NEW_DOMAIN_ROUTE_ID]);

type EditRouteParts = {
  /** The list section path, without the `edit/<accountId>` suffix. */
  sectionPath: string;
  /** The account id following the `edit` segment, when the account editor is open. */
  accountId: string | undefined;
};

function splitEditRoute(pathname: string): EditRouteParts {
  const segments = pathname.split('/');
  const editIndex = segments.indexOf(EDIT_ROUTE);
  return editIndex === -1
    ? { sectionPath: pathname, accountId: undefined }
    : {
        sectionPath: segments.slice(0, editIndex).join('/'),
        accountId: segments[editIndex + 1] || undefined,
      };
}

/** A label override for a path segment, once both the segment and its label are known. */
function crumbLabel(
  segment: string | undefined,
  label: string | undefined,
): Record<string, string> {
  return segment && label ? { [segment]: label } : {};
}

export const DomainPageHeader = () => {
  const [t] = useTranslation();
  const { pathname } = useLocation();
  const { sectionPath, accountId } = splitEditRoute(pathname);

  const domainsAppPath = `/${MANAGE}/${DOMAINS_ROUTE_ID}`;

  const segmentAfterBase = getSegmentAfterBase(pathname, domainsAppPath);
  const isDomainId = Boolean(segmentAfterBase) && !NON_DOMAIN_SEGMENTS.has(segmentAfterBase!);

  const { data: domain, isPlaceholderData } = useDomainById<{ name?: string }>({
    domainId: isDomainId ? segmentAfterBase : undefined,
    enabled: isDomainId,
  });
  const domainName = isPlaceholderData ? undefined : domain?.name;

  const globalBase = `${domainsAppPath}/${GLOBAL_ROUTE}`;
  const globalSections = buildSectionMenu(globalBase, GLOBAL_SECTION_ROUTES, t);

  const domainSectionMenu =
    isDomainId && DOMAIN_DETAIL_SECTIONS.length > 1
      ? buildSectionMenu(`${domainsAppPath}/${segmentAfterBase}`, DOMAIN_DETAIL_SECTIONS, t)
      : undefined;
  const isGlobalSection =
    sectionPath === globalBase || globalSections.some((s) => s.path === sectionPath);
  const globalSectionMenu = isGlobalSection ? globalSections : undefined;
  const sectionMenu = domainSectionMenu ?? globalSectionMenu;

  const crumbMenus = sectionMenu ? { [sectionPath]: sectionMenu } : undefined;
  const nonNavigableSegments =
    isDomainId && segmentAfterBase ? [GLOBAL_ROUTE, segmentAfterBase] : [GLOBAL_ROUTE];
  const { data: editedAccount } = useAccountDetail(accountId);
  const labelOverrides = {
    ...crumbLabel(segmentAfterBase, domainName),
    ...crumbLabel(accountId, editedAccount?.name),
  };
  const loading = isDomainId && !domainName;
  const crumbMenuHeaders = isDomainId && domainName ? { [sectionPath]: domainName } : undefined;

  return (
    <PageHeader
      crumbMenus={crumbMenus}
      crumbMenuHeaders={crumbMenuHeaders}
      nonNavigableSegments={nonNavigableSegments}
      labelOverrides={labelOverrides}
      hiddenSegments={[EDIT_ROUTE]}
      loading={loading}
    />
  );
};
