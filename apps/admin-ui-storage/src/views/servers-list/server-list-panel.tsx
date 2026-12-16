/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { PaginationState, SortingState } from '@tanstack/react-table';
import {
  DataTableLiveRegion,
  DataTablePagination,
  DataTableRoot,
  type DataTableRowAction,
  DataTableSearch,
  DataTableTable,
  DataTableTableFooter,
  DataTableToolbar,
} from '@zextras/ui-components';
import {
  replaceHistory,
  resolveTableStatus,
  useIsAdvanced,
  useMailstoreServers,
} from '@zextras/ui-shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DATA_VOLUMES } from '../../constants';
import { type ServerVolumeSummaryItem } from '../../services/server-volume-summary-service';
import { useServerVolumeSummary } from '../../services/use-server-volume-summary';
import { buildServerListColumns } from './server-list-columns';
import styles from './server-list-panel.module.css';
import { clampPageIndex, NAME_SORT, pageServers, sortServersByName } from './server-list-utils';

const PAGE_SIZE = 10;

function openServer(server: ServerVolumeSummaryItem): void {
  if (server.name) {
    replaceHistory(`/${server.name}/${DATA_VOLUMES}`);
  }
}

export const ServerListPanel = () => {
  const [t] = useTranslation();
  const isAdvanced = useIsAdvanced();
  const { data: allServersList = [], isLoading: serversLoading } = useMailstoreServers();
  const {
    data: serverListAll = [],
    isLoading: summaryLoading,
    isError,
    refetch,
  } = useServerVolumeSummary(isAdvanced, allServersList);

  const [searchServer, setSearchServer] = useState('');
  const [sorting, setSorting] = useState<SortingState>(NAME_SORT);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: PAGE_SIZE,
  });

  const servers = serverListAll.filter((item) => item.name.includes(searchServer));
  const sortedServers = sortServersByName(servers, sorting);
  const clampedPagination = clampPageIndex(pagination, servers.length);
  const pagedServers = pageServers(sortedServers, clampedPagination);
  const listLoading = serversLoading || (allServersList.length > 0 && summaryLoading);
  const tableStatus = resolveTableStatus(listLoading, isError, servers.length);
  const showPagination = servers.length > PAGE_SIZE;

  const columns = buildServerListColumns(t, isAdvanced);
  const rowActions: Array<DataTableRowAction> = [
    { id: 'open', label: t('volume.open_server', 'Open server') },
  ];

  function handleSearchChange(next: string): void {
    setSearchServer(next);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }

  function handlePaginationChange(
    updater: PaginationState | ((prev: PaginationState) => PaginationState),
  ): void {
    setPagination((prev) => {
      const current = clampPageIndex(prev, servers.length);
      const next = typeof updater === 'function' ? updater(current) : updater;
      return clampPageIndex(next, servers.length);
    });
  }

  function handleSortingChange(
    updater: SortingState | ((prev: SortingState) => SortingState),
  ): void {
    setSorting((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next.length > 0 ? next : NAME_SORT;
    });
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }

  return (
    <div className={styles.panel}>
      <div className={styles.title}>
        <ds-text as="h2" weight="bold">
          {t('buckets.servers_list', 'Servers List')}
        </ds-text>
      </div>
      <ds-divider></ds-divider>
      <div className={styles.content}>
        <div className={styles.tableHost}>
          <DataTableRoot
            data={pagedServers}
            columns={columns}
            getRowId={(row) => row.name}
            primaryColumnId="name"
            getRowLabel={(server) => server.name}
            manualSorting
            manualPagination
            manualFiltering
            rowCount={servers.length}
            state={{ sorting, pagination: clampedPagination }}
            onSortingChange={handleSortingChange}
            onPaginationChange={handlePaginationChange}
            rowActions={rowActions}
            rowActionsMode="direct"
            onRowAction={({ row }) => {
              openServer(row);
            }}
          >
            <DataTableLiveRegion />
            <DataTableToolbar>
              <DataTableSearch
                value={searchServer}
                onSearchChange={handleSearchChange}
                placeholder={t('storage.server_list.search_a_server', 'Search a server')}
                label={t('storage.server_list.search_a_server', 'Search a server')}
              />
            </DataTableToolbar>
            <DataTableTable
              aria-label={t('buckets.servers_list', 'Servers List')}
              status={tableStatus}
              onRetry={() => {
                void refetch();
              }}
              onRowClick={openServer}
              emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
              emptyDescription={null}
              errorTitle={t('label.something_went_wrong', 'Something went wrong')}
              errorDescription={t(
                'label.could_not_load_servers',
                'We could not load servers. Try again.',
              )}
              retryLabel={t('label.retry', 'Retry')}
            />
            {tableStatus !== 'loading' &&
              tableStatus !== 'error' &&
              (showPagination ? (
                <DataTablePagination />
              ) : (
                <DataTableTableFooter paginationThreshold={PAGE_SIZE} />
              ))}
          </DataTableRoot>
        </div>
      </div>
    </div>
  );
};
