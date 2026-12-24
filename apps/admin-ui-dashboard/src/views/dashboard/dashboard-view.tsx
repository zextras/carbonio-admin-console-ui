/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { LicenseBanner } from '@zextras/ui-components';
import {
  buildPath,
  getDomainList,
  getRights,
  useCurrentUserRights,
  useDomainInformation,
  useDomainSearch,
  useHasAllRights,
  useIsAdvanced,
  useServerVersion,
  useUserAccounts,
} from '@zextras/ui-shared';
import { useNavigate } from 'react-router';

import {
  ACCOUNTS,
  DISTRIBUTION_LIST,
  DOMAINS_ROUTE_ID,
  GLOBAL_DOMAIN_LIST_ROUTE,
  LIST,
  LIST_SERVER,
  NOTIFICATION_ROUTE_ID,
  SERVER,
  SERVERS_LIST,
  STORAGES_ROUTE_ID,
} from '../../constants';
import { CarbonioVersionInformation } from './carbonio-version-information-view';
import { DashboardNotification } from './dashboard-notification';
import { DashboardServerList } from './dashboard-server-list-view';
import styles from './dashboard-view.module.css';
import { QuickAccess } from './quick-access-view';
import { WhiteLabelBanner } from './white-label-banner';

const OWN_DOMAIN_SEARCH_LIMIT = 50;

export const Dashboard = () => {
  const navigate = useNavigate();
  const accounts = useUserAccounts();
  const userName = accounts[0]?.displayName || accounts[0]?.name?.split('@')[0] || '';
  const { serverVersion } = useServerVersion();

  const isAdvanced = useIsAdvanced();

  const { data: domainInformation, isPending: isDomainInformationPending } = useDomainInformation();
  // SearchDirectory only returns the domains the admin has rights on: a delegated admin
  // whose own domain is not in the result cannot open it.
  const ownDomainName: string | undefined = domainInformation?.name;
  const { data: ownDomainSearch, isPending: isOwnDomainSearchPending } = useDomainSearch({
    searchQuery: ownDomainName ?? '',
    limit: OWN_DOMAIN_SEARCH_LIMIT,
    offset: 0,
    enabled: Boolean(ownDomainName),
    queryFn: () => getDomainList(ownDomainName, 0, OWN_DOMAIN_SEARCH_LIMIT),
  });
  const { data: rights } = useCurrentUserRights();
  const adminHasAllRights = useHasAllRights();
  const hasListServerRights =
    rights != null &&
    rights.length > 0 &&
    getRights(rights, SERVER).some(
      (item: Record<string, string>) => item?.n && item?.n === LIST_SERVER,
    );

  // A failed GetDomain (no rights on the own domain) settles as an error, not pending.
  // The Quick Access buttons wait for it and for the domain search before deciding where to go.
  const isOwnDomainLoading =
    isDomainInformationPending || (Boolean(ownDomainName) && isOwnDomainSearchPending);

  function openOperationView(operation: string) {
    if (isOwnDomainLoading) {
      return;
    }
    const ownDomainId: string | undefined = domainInformation?.id;
    const canAccessOwnDomain =
      ownDomainId !== undefined && ownDomainSearch?.domain?.some((d) => d.id === ownDomainId);
    if (!canAccessOwnDomain) {
      void navigate(buildPath(DOMAINS_ROUTE_ID, GLOBAL_DOMAIN_LIST_ROUTE));
    } else if (operation === 'account') {
      void navigate(buildPath(DOMAINS_ROUTE_ID, ownDomainId, ACCOUNTS));
    } else if (operation === 'mailinglist') {
      void navigate(buildPath(DOMAINS_ROUTE_ID, ownDomainId, DISTRIBUTION_LIST));
    }
  }

  function goToMailStoreServerList() {
    void navigate(buildPath(STORAGES_ROUTE_ID, SERVERS_LIST));
  }
  function goToMailNotification() {
    void navigate(buildPath(NOTIFICATION_ROUTE_ID, LIST));
  }

  return (
    <div>
      <ds-divider color="gray6"></ds-divider>
      <div className={styles.content}>
        {isAdvanced && adminHasAllRights && <LicenseBanner redirectButtonHasToAppear />}
        <WhiteLabelBanner />
        <div className={styles.section}>
          <div className={styles.row}>
            <div className={styles.versionCol}>
              <CarbonioVersionInformation userName={userName} serverVersion={serverVersion} />
            </div>
            <div className={styles.quickAccessCol}>
              <QuickAccess
                openOperationView={openOperationView}
                domainName={domainInformation?.name}
                isOpenDisabled={isOwnDomainLoading}
              />
            </div>
          </div>
        </div>

        {isAdvanced && (
          <div className={styles.section}>
            <div className={styles.notificationCol}>
              <DashboardNotification goToMailNotification={goToMailNotification} />
            </div>
          </div>
        )}
        {hasListServerRights && (
          <div className={styles.section}>
            <div className={styles.serverListCol}>
              <DashboardServerList
                goToMailStoreServerList={goToMailStoreServerList}
                serverVersion={serverVersion}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
