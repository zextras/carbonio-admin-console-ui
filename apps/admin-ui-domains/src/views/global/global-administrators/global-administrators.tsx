/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useQueryClient } from '@tanstack/react-query';
import {
  buildFilterChips,
  type DataTableColumnDef,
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
  useDebouncedValue,
} from '@zextras/ui-shared';
import { noop } from 'lodash-es';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { ASC, DESC, GENERAL_SECTION, RECORD_DISPLAY_LIMIT } from '../../../constants';
import { useQueryErrorSnackbar } from '../../../hooks/use-query-error-snackbar';
import { useServerTableState } from '../../../hooks/use-server-table-state';
import { domainQueryKeys } from '../../../services/domain-query-keys';
import {
  parseAccountListDirectory,
  useAccountListDirectory,
} from '../../../services/use-account-list-directory';
import { AccountEditPage } from '../../edit-account/account-edit-page';
import { useEditRoute } from '../../edit-account/use-edit-route';
import {
  type AccountRowItem,
  flattenAccountAttributes,
  getAccountUserType,
} from '../../manage/accounts/account-row';
import styles from './global-administrators.module.css';

const ADMIN_ACCOUNT_ATTRS =
  'displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraCreateTimestamp,zimbraMailQuota,zimbraNotes,mail';

const ADMIN_ONLY_FILTER = '(&(zimbraIsAdminAccount=TRUE))';
const DELEGATED_ONLY_FILTER =
  '(&(zimbraIsDelegatedAdminAccount=TRUE)(!(zimbraIsAdminAccount=TRUE)))';
const ALL_ADMINS_FILTER = `(|${ADMIN_ONLY_FILTER}${DELEGATED_ONLY_FILTER})`;

const ADMIN_SORTABLE_IDS = new Set(['name']);
const NAME_SORT: Array<{ id: string; desc: boolean }> = [{ id: 'name', desc: false }];

const ADMIN_TYPE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'delegated', label: 'DelegatedAdmin' },
] as const;

type AdminSortState = Array<{ id: string; desc: boolean }>;

type AdminListData = {
  accounts: Array<AccountRowItem>;
  total: number;
};

function selectAdminListWithTotal(res: { searchTotal?: number }): AdminListData {
  return {
    accounts: parseAccountListDirectory(res).map(flattenAccountAttributes),
    total: res?.searchTotal ?? 0,
  };
}

function buildAdminDirectoryQuery(searchText: string, selectedTypes: Array<string>): string {
  let typeClause = ALL_ADMINS_FILTER;
  if (selectedTypes.length === 1) {
    typeClause = selectedTypes[0] === 'admin' ? ADMIN_ONLY_FILTER : DELEGATED_ONLY_FILTER;
  }
  const searchClause = buildSearchFilterQuery(searchText, '');
  return searchClause ? `(&${typeClause}${searchClause})` : typeClause;
}

function sortingToAdminParams(sorting: AdminSortState): {
  sortBy: string;
  sortAscending: string;
} {
  const active = sorting[0];
  if (!active || !ADMIN_SORTABLE_IDS.has(active.id)) {
    return { sortBy: 'name', sortAscending: ASC };
  }
  return { sortBy: active.id, sortAscending: active.desc ? DESC : ASC };
}

type AdminCellProps = {
  row: { original: AccountRowItem };
};

const AdminAccountCell = ({ row }: AdminCellProps) => (
  <ds-text as="span" size="small" weight="regular" color="gray0">
    {row.original.name || ' '}
  </ds-text>
);

const AdminTypeCell = ({ row }: AdminCellProps) => (
  <ds-text as="span" size="small" weight="light" color="gray0">
    {getAccountUserType(row.original)}
  </ds-text>
);

const AdminDomainCell = ({ row }: AdminCellProps) => (
  <ds-text as="span" size="small" weight="light" color="gray0">
    {row.original.name?.split('@')[1] || ' '}
  </ds-text>
);

const AdminDescriptionCell = ({ row }: AdminCellProps) => {
  const description = (row.original.description as string | undefined) || '\u00a0';
  return (
    <ds-text as="span" size="small" weight="light" color="gray0">
      {description}
    </ds-text>
  );
};

/**
 * Global administrators view: paginated list of admin/delegated-admin
 * accounts; a row click opens the account editor in place of the table.
 */
export const GlobalAdministrators = () => {
  const [t] = useTranslation();
  const queryClient = useQueryClient();
  const { editingId, openEditor, closeEditor } = useEditRoute();
  const [totalRowCount, setTotalRowCount] = useState<number | undefined>();

  const {
    sorting,
    setSorting,
    pagination,
    setPagination,
    searchString,
    setSearchString,
    filters,
    setFilters,
  } = useServerTableState({
    pageSize: RECORD_DISPLAY_LIMIT,
    initialSorting: NAME_SORT,
    totalRowCount,
  });

  const selectedTypes = enumFilterValues(filters, 'type');
  const debouncedSearch = useDebouncedValue(searchString, 700);
  const searchQuery = buildAdminDirectoryQuery(debouncedSearch, selectedTypes);
  const { sortBy, sortAscending } = sortingToAdminParams(sorting);

  const { data, isPending, isError, error, refetch } = useAccountListDirectory({
    attr: ADMIN_ACCOUNT_ATTRS,
    type: 'accounts',
    domainName: '',
    query: searchQuery,
    offset: pagination.pageIndex * pagination.pageSize,
    limit: pagination.pageSize,
    sortBy,
    sortAscending,
    select: selectAdminListWithTotal,
  });

  const { data: allAdminsData } = useAccountListDirectory({
    attr: ADMIN_ACCOUNT_ATTRS,
    type: 'accounts',
    domainName: '',
    query: ALL_ADMINS_FILTER,
    offset: 0,
    limit: 1,
    sortBy: 'name',
    sortAscending: ASC,
    select: selectAdminListWithTotal,
  });

  if (data?.total !== totalRowCount) {
    setTotalRowCount(data?.total);
  }

  useQueryErrorSnackbar(isError ? error : null);

  const accounts = data?.accounts ?? [];
  const totalAccount = data?.total ?? 0;
  const totalAdminsCatalog = allAdminsData?.total ?? totalAccount;
  const tableStatus = resolveTableStatus(isPending, isError, totalAccount);

  const openDetailView = (acc: AccountRowItem): void => {
    if (acc.id) openEditor(acc.id);
  };

  function handleSortingChange(
    updater: AdminSortState | ((prev: AdminSortState) => AdminSortState),
  ): void {
    const next = typeof updater === 'function' ? updater(sorting) : updater;
    setSorting(next.length > 0 ? next : NAME_SORT);
  }

  const invalidateAdminAccountList = (): void => {
    queryClient
      .invalidateQueries({
        queryKey: domainQueryKeys.accountListDirectory.base(),
      })
      .catch(() => {});
  };

  const filterDefs: Array<DataTableFilterDef> = [
    {
      id: 'type',
      label: t('label.type', 'Type'),
      type: 'enum',
      options: ADMIN_TYPE_OPTIONS.map((option) => ({
        value: option.value,
        label: option.label,
      })),
    },
  ];

  const rowActions: Array<DataTableRowAction> = [
    { id: 'edit', label: t('label.edit_account', 'Edit account') },
  ];

  const columns: Array<DataTableColumnDef<AccountRowItem>> = [
    {
      id: 'name',
      accessorKey: 'name',
      header: t('label.account', 'Account'),
      enableSorting: true,
      meta: { width: '25%', primary: true, fixed: true, copyable: true },
      cell: AdminAccountCell,
    },
    {
      id: 'type',
      accessorFn: (row) => getAccountUserType(row),
      header: t('label.type', 'Type'),
      enableSorting: false,
      meta: { width: '15%' },
      cell: AdminTypeCell,
    },
    {
      id: 'domain',
      accessorFn: (row) => row.name?.split('@')[1] ?? '',
      header: t('label.domain', 'domain'),
      enableSorting: false,
      meta: { width: '20%' },
      cell: AdminDomainCell,
    },
    {
      id: 'description',
      accessorFn: (row) => (row.description as string | undefined) ?? '',
      header: t('label.description', 'Description'),
      enableSorting: false,
      meta: { width: '40%' },
      cell: AdminDescriptionCell,
    },
  ];

  const filterChips = buildFilterChips(filters, filterDefs);
  const showPaginationControls = totalAccount > RECORD_DISPLAY_LIMIT;

  return (
    <>
      {editingId && (
        <AccountEditPage
          key={editingId}
          accountId={editingId}
          initialTab={GENERAL_SECTION}
          onClose={closeEditor}
          onSaved={invalidateAdminAccountList}
          onDeleted={invalidateAdminAccountList}
        />
      )}
      <div className={styles.root} hidden={!!editingId}>
        <div className={styles.header}>
          <ds-text as="h1" size="medium" weight="bold" color="gray0">
            {t('label.administrators', 'Administrators')}
          </ds-text>
          <ds-text as="p" size="small" weight="light" color="gray1">
            {t('label.administrators_count', '{{count}} administrators', {
              count: totalAdminsCatalog,
            })}
          </ds-text>
        </div>
        <div className={styles.dividerRow}>
          <ds-divider></ds-divider>
        </div>
        <div className={styles.contentWrapper}>
          <div className={styles.tableCard}>
            <div className={styles.tableArea}>
              <DataTableRoot
                data={accounts}
                columns={columns}
                getRowId={(row) => row.id}
                primaryColumnId="name"
                getRowLabel={(acc) => acc.name}
                manualSorting
                manualPagination
                manualFiltering
                rowCount={totalAccount}
                persistenceKey="admin.domains.global-administrators"
                state={{ sorting, pagination }}
                onSortingChange={handleSortingChange}
                onPaginationChange={setPagination}
                rowActions={rowActions}
                rowActionsMode="direct"
                onRowAction={({ action, row }) => {
                  if (action.id === 'edit') {
                    openDetailView(row);
                  }
                }}
              >
                <DataTableLiveRegion />
                <DataTableToolbar>
                  <DataTableSearch
                    value={searchString}
                    onSearchChange={setSearchString}
                    placeholder={t(
                      'label.i_am_looking_for_this_account',
                      `I'm looking for this account…`,
                    )}
                    label={t(
                      'label.i_am_looking_for_this_account',
                      `I'm looking for this account…`,
                    )}
                  />
                  <DataTableFilters
                    filterDefs={filterDefs}
                    filters={filters}
                    onFiltersChange={setFilters}
                    onApplyResetSelection={noop}
                  />
                  <DataTableCustomize />
                </DataTableToolbar>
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
                  aria-label={t('label.administrators', 'Administrators')}
                  status={tableStatus}
                  onRetry={() => {
                    refetch().catch(() => {});
                  }}
                  onRowClick={openDetailView}
                  emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
                  emptyDescription={
                    <Trans
                      i18nKey="label.create_account_list_msg"
                      defaults="You can create a new Account by clicking on <bold>Create</bold> button (upper right corner) or on the Add (<bold>+</bold>) button up here"
                      components={{ bold: <strong /> }}
                    />
                  }
                  errorTitle={t('label.something_went_wrong', 'Something went wrong')}
                  errorDescription={t(
                    'label.could_not_load_administrators',
                    'We could not load administrators. Try again.',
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
    </>
  );
};
