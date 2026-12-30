/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQueryClient } from '@tanstack/react-query';
import type { PaginationState, RowSelectionState, Updater } from '@tanstack/react-table';
import {
  buildFilterChips,
  Button,
  DataTableBulkBar,
  DataTableCustomize,
  DataTableFilterChips,
  type DataTableFilterDef,
  DataTableFilters,
  DataTableLiveRegion,
  DataTablePagination,
  DataTableRoot,
  type DataTableRowAction,
  DataTableSearch,
  DataTableTable,
  DataTableTableFooter,
  DataTableToolbar,
  removeFilterChip,
} from '@zextras/ui-components';
import {
  buildSearchFilterQuery,
  enumFilterValues,
  resolveTableStatus,
  statusFilterToLdap,
  useDebouncedValue,
} from '@zextras/ui-shared';
import { noop } from 'lodash-es';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { useParams } from 'react-router';

import { ASC, DESC, RECORD_DISPLAY_LIMIT } from '../../../constants';
import { useQueryErrorSnackbar } from '../../../hooks/use-query-error-snackbar';
import { useSelectedDomain } from '../../../hooks/use-selected-domain';
import { useServerTableState } from '../../../hooks/use-server-table-state';
import { domainQueryKeys } from '../../../services/domain-query-keys';
import { type ResourceEntry, useCalResourceList } from '../../../services/use-cal-resource';
import { useResourcesTableWidthStore } from '../../../store/resources-table-width';
import { AccountEditPage } from '../../edit-account/account-edit-page';
import { useEditRoute } from '../../edit-account/use-edit-route';
import { CreateResource } from './create-resource';
import styles from './domain-resources.module.css';
import { buildResourceColumns, RESOURCE_SORT_FIELDS } from './resource-columns';
import { ResourceDeleteDialog } from './resource-delete-dialog';
import { type ResourceRow, toResourceRow } from './resource-row';
import { useResourceBulkActions } from './use-resource-bulk-actions';

type ResourceSortState = Array<{ id: string; desc: boolean }>;

const DISPLAY_NAME_SORT: ResourceSortState = [{ id: 'displayName', desc: false }];

const ROW_ACTION_EDIT = 'edit';
const ROW_ACTION_DELETE = 'delete';

const STATUS_OPTIONS = [
  { value: 'active', labelKey: 'label.active', labelDefault: 'Active' },
  { value: 'closed', labelKey: 'label.closed', labelDefault: 'Closed' },
] as const;

const TYPE_OPTIONS = [
  { value: 'Location', labelKey: 'label.location', labelDefault: 'Location' },
  { value: 'Equipment', labelKey: 'label.equipment', labelDefault: 'Equipment' },
] as const;

/** The server field a column sorts by; a column that cannot sort falls back to the default one. */
function sortField(columnId: string): string {
  return (
    RESOURCE_SORT_FIELDS[columnId as keyof typeof RESOURCE_SORT_FIELDS] ??
    RESOURCE_SORT_FIELDS.displayName
  );
}

function sortingToParams(sorting: ResourceSortState): {
  sortBy: string;
  sortOrder: typeof ASC | typeof DESC;
} {
  const entry = sorting.find((item) => item.id in RESOURCE_SORT_FIELDS) ?? DISPLAY_NAME_SORT[0];
  return { sortBy: sortField(entry.id), sortOrder: entry.desc ? DESC : ASC };
}

function toRows(entries: Array<ResourceEntry> | undefined): Array<ResourceRow> {
  return (entries ?? []).map(toResourceRow);
}

/** The selection with `rowId` added, or removed when it is already selected. */
function toggleRowSelection(selection: RowSelectionState, rowId: string): RowSelectionState {
  return selection[rowId]
    ? Object.fromEntries(Object.entries(selection).filter(([id]) => id !== rowId))
    : { ...selection, [rowId]: true };
}

export const DomainResources = () => {
  const [t] = useTranslation();
  const { domainId } = useParams();
  const { data: domain, isPlaceholderData } = useSelectedDomain();
  const domainName = domain?.name;
  const domainLoading = !domain || isPlaceholderData;

  const { editingId, closeEditor, openEditor } = useEditRoute();
  const queryClient = useQueryClient();

  function refreshResources(): void {
    void queryClient.invalidateQueries({ queryKey: [...domainQueryKeys.all, 'cal-resource-list'] });
  }
  const [resourceToDelete, setResourceToDelete] = useState<ResourceRow | null>(null);
  const [showCreateView, setShowCreateView] = useState(false);
  const [totalRowCount, setTotalRowCount] = useState<number | undefined>();
  const tableWidth = useResourcesTableWidthStore((s) => s.width);
  const setTableWidth = useResourcesTableWidthStore((s) => s.setWidth);

  const {
    sorting,
    setSorting,
    pagination,
    setPagination,
    rowSelection,
    setRowSelection,
    searchString,
    setSearchString,
    filters,
    setFilters,
  } = useServerTableState({
    resetKey: domainId,
    pageSize: RECORD_DISPLAY_LIMIT,
    initialSorting: DISPLAY_NAME_SORT,
    totalRowCount,
  });

  const debouncedSearch = useDebouncedValue(searchString, 700);
  const statusFilter = statusFilterToLdap(
    enumFilterValues(filters, 'status'),
    'zimbraAccountStatus',
  );
  const typeFilter = statusFilterToLdap(enumFilterValues(filters, 'type'), 'zimbraCalResType');
  const { sortBy, sortOrder } = sortingToParams(sorting);

  const { data, isPending, isError, error, refetch } = useCalResourceList({
    domainName,
    query: buildSearchFilterQuery(debouncedSearch, statusFilter, typeFilter),
    sortBy,
    sortOrder,
    offset: pagination.pageIndex * pagination.pageSize,
    limit: pagination.pageSize,
  });

  const { data: catalogData } = useCalResourceList({
    domainName,
    query: '',
    sortBy: 'displayName',
    sortOrder: ASC,
    offset: 0,
    limit: 1,
  });

  const totalResources: number | undefined = data?.searchTotal;
  if (totalResources !== totalRowCount) {
    setTotalRowCount(totalResources);
  }

  useQueryErrorSnackbar(error);

  function openEditView(row: ResourceRow): void {
    openEditor(row.id);
  }

  function handleSortingChange(
    updater: ResourceSortState | ((prev: ResourceSortState) => ResourceSortState),
  ): void {
    setSorting((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const sortableOnly = next.filter((entry) => entry.id in RESOURCE_SORT_FIELDS).slice(0, 1);
      return sortableOnly.length > 0 ? sortableOnly : DISPLAY_NAME_SORT;
    });
  }

  const rows = toRows(data?.calresource);
  const { bulkActions, onBulkAction } = useResourceBulkActions(rows);
  const hasSelection = Object.values(rowSelection).some(Boolean);

  /** While rows are selected, a row click adds or removes that row instead of opening the editor. */
  function handleRowClick(row: ResourceRow): void {
    if (hasSelection) {
      setRowSelection(toggleRowSelection(rowSelection, row.id));
    } else {
      openEditView(row);
    }
  }

  /** Selection is per page: a bulk action only touches rows the admin can see. */
  function handlePaginationChange(updater: Updater<PaginationState>): void {
    const next = typeof updater === 'function' ? updater(pagination) : updater;
    if (next.pageIndex !== pagination.pageIndex || next.pageSize !== pagination.pageSize) {
      setRowSelection({});
    }
    setPagination(next);
  }
  const tableStatus = resolveTableStatus(isPending, isError, rows.length);
  const catalogTotal: number = catalogData?.searchTotal ?? 0;

  const filterDefs: Array<DataTableFilterDef> = [
    {
      id: 'status',
      label: t('label.status', 'Status'),
      type: 'enum',
      options: STATUS_OPTIONS.map((option) => ({
        label: t(option.labelKey, option.labelDefault),
        value: option.value,
      })),
    },
    {
      id: 'type',
      label: t('label.type', 'Type'),
      type: 'enum',
      options: TYPE_OPTIONS.map((option) => ({
        label: t(option.labelKey, option.labelDefault),
        value: option.value,
      })),
    },
  ];

  const rowActions: Array<DataTableRowAction> = [
    { id: ROW_ACTION_EDIT, label: t('label.edit_resource', 'Edit resource') },
    { id: ROW_ACTION_DELETE, label: t('label.delete_resource', 'Delete resource'), danger: true },
  ];

  function handleRowAction({
    action,
    row,
  }: {
    action: DataTableRowAction;
    row: ResourceRow;
  }): void {
    if (action.id === ROW_ACTION_EDIT) {
      openEditView(row);
    } else if (action.id === ROW_ACTION_DELETE) {
      setResourceToDelete(row);
    }
  }

  const filterChips = buildFilterChips(filters, filterDefs);
  const showPaginationControls = (totalResources ?? 0) > RECORD_DISPLAY_LIMIT;
  const searchLabel = t('label.i_am_looking_for_this_resource', "I'm looking for this resource…");

  return (
    <>
      {editingId && (
        <AccountEditPage
          kind="resource"
          key={editingId}
          accountId={editingId}
          onClose={closeEditor}
          onSaved={refreshResources}
          onDeleted={refreshResources}
        />
      )}
      <div className={styles.page} hidden={!!editingId}>
        <div className={styles.headerOuterRow}>
          <div className={styles.headerBar}>
            <div className={styles.headerRow}>
              <div className={styles.headerSide}>
                <div className={styles.headerTitles}>
                  <ds-text as="h1" size="medium" weight="bold" color="gray0">
                    {t('label.resources', 'Resources')}
                  </ds-text>
                  <ds-text as="p" size="small" weight="light" color="gray1">
                    {t('label.resource_count', '{{count}} resources', { count: catalogTotal })}
                  </ds-text>
                </div>
              </div>
              <div className={styles.headerActions}>
                <Button
                  color="primary"
                  icon="Plus"
                  iconPlacement="left"
                  label={t('label.create_resource', 'Create resource')}
                  style={{ textTransform: 'none' }}
                  disabled={domainLoading}
                  onClick={(): void => setShowCreateView(true)}
                />
              </div>
            </div>
          </div>
        </div>
        <div className={styles.dividerRow}>
          <ds-divider></ds-divider>
        </div>
        <div className={styles.scrollArea}>
          <div className={styles.contentRow}>
            <div className={styles.tablePanel}>
              <div className={styles.tableRow}>
                <DataTableRoot
                  data={rows}
                  columns={buildResourceColumns(t)}
                  getRowId={(row) => row.id}
                  primaryColumnId="displayName"
                  getRowLabel={(row) => row.displayName || row.name}
                  manualSorting
                  manualPagination
                  manualFiltering
                  rowCount={totalResources ?? 0}
                  persistenceKey="admin.domains.resources"
                  enableRowSelection
                  state={{ sorting, pagination, rowSelection }}
                  onSortingChange={handleSortingChange}
                  onPaginationChange={handlePaginationChange}
                  onRowSelectionChange={setRowSelection}
                  rowActions={rowActions}
                  onRowAction={handleRowAction}
                >
                  <DataTableLiveRegion />
                  {/* The bulk bar replaces the toolbar in a slot of fixed height, so selecting
                    rows never shifts the table. */}
                  <div className={styles.toolbarSlot}>
                    {!hasSelection && (
                      <DataTableToolbar>
                        <DataTableSearch
                          value={searchString}
                          onSearchChange={setSearchString}
                          placeholder={searchLabel}
                          label={searchLabel}
                        />
                        <DataTableFilters
                          filterDefs={filterDefs}
                          filters={filters}
                          onFiltersChange={setFilters}
                          onApplyResetSelection={noop}
                        />
                        <DataTableCustomize width={tableWidth} onWidthChange={setTableWidth} />
                      </DataTableToolbar>
                    )}
                    <DataTableBulkBar
                      actions={bulkActions}
                      onBulkAction={onBulkAction}
                      clearSelectionLabel={t('label.deselect_all', 'Deselect all')}
                    />
                  </div>
                  {filterChips.length > 0 && (
                    <DataTableFilterChips
                      chips={filterChips}
                      onRemoveChip={(chip) => {
                        setFilters(removeFilterChip(filters, chip));
                      }}
                      onClearAll={() => {
                        setFilters({});
                      }}
                    />
                  )}
                  <DataTableTable
                    aria-label={t('label.resources', 'Resources')}
                    status={tableStatus}
                    onRetry={() => {
                      void refetch();
                    }}
                    onRowClick={handleRowClick}
                    emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
                    emptyDescription={
                      <Trans
                        i18nKey="label.create_resource_msg"
                        defaults="You can create a new resource by clicking on <bold>Create</bold> button (upper left corner) or on the Add (<bold>+</bold>) button up here"
                        components={{ bold: <strong /> }}
                      />
                    }
                    errorTitle={t('label.something_went_wrong', 'Something went wrong')}
                    errorDescription={t(
                      'label.error_loading_resources',
                      'Failed to load resources. Please try again.',
                    )}
                    retryLabel={t('label.retry', 'Retry')}
                  />
                  {tableStatus !== 'loading' &&
                    tableStatus !== 'error' &&
                    (showPaginationControls ? (
                      <DataTablePagination />
                    ) : (
                      <DataTableTableFooter paginationThreshold={RECORD_DISPLAY_LIMIT} />
                    ))}
                </DataTableRoot>
              </div>
            </div>
          </div>
        </div>
        {resourceToDelete && (
          <ResourceDeleteDialog
            resourceId={resourceToDelete.id}
            resourceName={resourceToDelete.name}
            isAccountClosed={resourceToDelete.status === 'closed'}
            onClose={() => setResourceToDelete(null)}
            onDeleted={() => setResourceToDelete(null)}
          />
        )}
        {showCreateView && <CreateResource onClose={() => setShowCreateView(false)} />}
      </div>
    </>
  );
};
