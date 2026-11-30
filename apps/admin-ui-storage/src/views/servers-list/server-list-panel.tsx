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

const PAGE_SIZE = 10;
const NAME_SORT: SortingState = [{ id: 'name', desc: false }];

// Temporary demo rows for pagination testing. Delete this list and the spread below.
const DEMO_SERVERS: Array<ServerVolumeSummaryItem> = Array.from({ length: 20 }, (_, index) => {
  const number = index + 1;
  return {
    name: `zz-demo-server-${String(number).padStart(2, '0')}.example.test`,
    description: `Demo server ${number}`,
    primaries: (number % 5) + 1,
    secondaries: number % 3,
    indexes: (number % 4) + 1,
    hsmScheduled: number % 2 === 0,
    indexer: { running: number % 3 !== 0 },
  };
});

function clampPageIndex(pagination: PaginationState, rowCount: number): PaginationState {
  const maxPageIndex = Math.max(0, Math.ceil(rowCount / pagination.pageSize) - 1);
  return pagination.pageIndex > maxPageIndex
    ? { ...pagination, pageIndex: maxPageIndex }
    : pagination;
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

  const servers = [...serverListAll, ...DEMO_SERVERS].filter((item) =>
    item.name.includes(searchServer),
  );
  const listLoading = serversLoading || (allServersList.length > 0 && summaryLoading);
  const tableStatus = resolveTableStatus(listLoading, isError, servers.length);
  const showPagination = servers.length > PAGE_SIZE;

  const clampedPagination = clampPageIndex(pagination, servers.length);
  if (clampedPagination.pageIndex !== pagination.pageIndex) {
    setPagination(clampedPagination);
  }

  const columns = buildServerListColumns(t, isAdvanced);
  const rowActions: Array<DataTableRowAction> = [
    { id: 'open', label: t('volume.open_server', 'Open server') },
  ];

  function openServer(server: ServerVolumeSummaryItem): void {
    if (server.name) {
      replaceHistory(`/${server.name}/${DATA_VOLUMES}`);
    }
  }

  function handleSearchChange(next: string): void {
    setSearchServer(next);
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
        <DataTableRoot
          data={servers}
          columns={columns}
          getRowId={(row) => row.name}
          primaryColumnId="name"
          getRowLabel={(server) => server.name}
          manualSorting={false}
          manualPagination={false}
          manualFiltering
          rowCount={servers.length}
          state={{ sorting, pagination }}
          onSortingChange={setSorting}
          onPaginationChange={setPagination}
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
              placeholder={t('label.search_a_server', 'Search a server')}
              label={t('label.search_a_server', 'Search a server')}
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
  );
};
