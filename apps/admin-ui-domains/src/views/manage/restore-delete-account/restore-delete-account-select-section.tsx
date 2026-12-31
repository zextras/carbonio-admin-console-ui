/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { RowSelectionState, Updater } from '@tanstack/react-table';
import {
	type DataTableColumnDef,
	DataTableLiveRegion,
	DataTablePagination,
	DataTableRoot,
	DataTableSearch,
	DataTableTable,
	DataTableTableFooter,
	DataTableToolbar,
} from '@zextras/ui-components';
import { resolveTableStatus, useDebouncedValue } from '@zextras/ui-shared';
import { useContext, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { RECORD_DISPLAY_LIMIT } from '../../../constants';
import { useQueryErrorSnackbar } from '../../../hooks/use-query-error-snackbar';
import { useSelectedDomain } from '../../../hooks/use-selected-domain';
import { useServerTableState } from '../../../hooks/use-server-table-state';
import { type BackupAccountRow, useBackupAccounts } from '../../../services/use-backup-accounts';
import { getFormatedShortDate } from '../../utility/utils';
import { RestoreDeleteAccountContext } from './restore-delete-account-context';
import styles from './restore-delete-account-select-section.module.css';

const SEARCH_DEBOUNCE_MS = 1000;

type BackupAccountCellProps = {
	row: { original: BackupAccountRow };
};

type DateCellProps = {
	timestamp: number | undefined;
};

function buildAccountRowId(account: BackupAccountRow): string {
	return `${account.id}-${account.serverName}`;
}

function formatTimestamp(timestamp: number | undefined): string {
	return timestamp ? getFormatedShortDate(new Date(timestamp)) : '';
}

const AccountNameCell = ({ row }: BackupAccountCellProps) => (
	<ds-text as="span" size="small" weight="regular" color="gray0">
		{row.original.name || ' '}
	</ds-text>
);

const ServerNameCell = ({ row }: BackupAccountCellProps) => (
	<ds-text as="span" size="small" weight="light" color="gray0">
		{row.original.serverName || ' '}
	</ds-text>
);

const HasBackupCell = ({ row }: BackupAccountCellProps) => (
	<ds-text as="span" size="small" weight="light" color="gray0">
		{row.original.status === 'Active' ? 'Yes' : 'No'}
	</ds-text>
);

const DateCell = ({ timestamp }: DateCellProps) => (
	<ds-text as="span" size="small" weight="light" color="gray0">
		{formatTimestamp(timestamp) || '\u00a0'}
	</ds-text>
);

const CreationDateCell = ({ row }: BackupAccountCellProps) => (
	<DateCell timestamp={row.original.creationTimestamp} />
);

const DeletionDateCell = ({ row }: BackupAccountCellProps) => (
	<DateCell timestamp={row.original.deletedTimestamp} />
);

/**
 * First step of the Restore Account wizard: pick one backup account from a
 * server-filtered, server-paged list. The pick fills the wizard context, which
 * enables NEXT.
 */
export const RestoreDeleteInheritedSelectSection = () => {
	const [t] = useTranslation();
	const { data: domain } = useSelectedDomain();
	const domainName = domain?.name;
	const { restoreAccountDetail, setRestoreAccountDetail } = useContext(RestoreDeleteAccountContext);
	const [totalRowCount, setTotalRowCount] = useState<number | undefined>();

	const { pagination, setPagination, rowSelection, setRowSelection, searchString, setSearchString } =
		useServerTableState({
			resetKey: domainName,
			pageSize: RECORD_DISPLAY_LIMIT,
			totalRowCount,
		});

	const debouncedSearch = useDebouncedValue(searchString, SEARCH_DEBOUNCE_MS);
	const { data, isPending, isError, error, refetch } = useBackupAccounts({
		domainName,
		filter: debouncedSearch,
		page: pagination.pageIndex,
		pageSize: pagination.pageSize,
	});

	const accounts = data?.accounts ?? [];
	const allServerError = data?.allServerError;
	const loadFailed = isError || Boolean(allServerError);
	const tableStatus = resolveTableStatus(isPending, loadFailed, accounts.length);
	const showPaginationControls = totalRowCount !== undefined && totalRowCount > RECORD_DISPLAY_LIMIT;

	if (data?.total !== totalRowCount && data !== undefined) {
		setTotalRowCount(data.total);
	}

	useQueryErrorSnackbar(isError ? error : null);
	useQueryErrorSnackbar(allServerError ?? null);

	function selectAccount(account: BackupAccountRow): void {
		setRowSelection({ [buildAccountRowId(account)]: true });
		setRestoreAccountDetail({
			...restoreAccountDetail,
			name: account.name,
			copyAccount: account.name,
			id: account.id,
			status: account.status,
			createDate: account.creationTimestamp,
			serverName: account.serverName,
		});
	}

	// Only one account can be restored at a time, so a newly checked row replaces the previous pick.
	const handleRowSelectionChange = (updater: Updater<RowSelectionState>): void => {
		const next = typeof updater === 'function' ? updater(rowSelection) : updater;
		const addedId = Object.keys(next).find((id) => next[id] && !rowSelection[id]);
		const account = accounts.find((item) => buildAccountRowId(item) === addedId);
		if (account) {
			selectAccount(account);
		}
	};

	const columns: Array<DataTableColumnDef<BackupAccountRow>> = [
		{
			id: 'account',
			accessorKey: 'name',
			header: t('label.account', 'Account'),
			enableSorting: false,
			meta: { width: '30%', primary: true, fixed: true },
			cell: AccountNameCell,
		},
		{
			id: 'serverName',
			accessorKey: 'serverName',
			header: t('label.server_name', 'Server Name'),
			enableSorting: false,
			meta: { width: '25%' },
			cell: ServerNameCell,
		},
		{
			id: 'hasBackup',
			accessorFn: (row) => (row.status === 'Active' ? 'Yes' : 'No'),
			header: t('label.has_backup', 'Has Backup'),
			enableSorting: false,
			meta: { width: '10%' },
			cell: HasBackupCell,
		},
		{
			id: 'creationDate',
			accessorFn: (row) => formatTimestamp(row.creationTimestamp),
			header: t('label.creation_date', 'Creation Date'),
			enableSorting: false,
			meta: { width: '15%' },
			cell: CreationDateCell,
		},
		{
			id: 'deletionDate',
			accessorFn: (row) => formatTimestamp(row.deletedTimestamp),
			header: t('label.deletion_date', 'Deletion Date'),
			enableSorting: false,
			meta: { width: '15%' },
			cell: DeletionDateCell,
		},
	];

	return (
		<div className={styles.root}>
			<div className={styles.panel}>
				<div className={styles.intro}>
					<ds-text as="p" size="medium" color="gray0" weight="regular">
						{t(
							'label.restore_select_account_row_1',
							`Through this tool, you'll be able to restore an entire account from the backup into a new account.`,
						)}
					</ds-text>
					<ds-text as="p" size="medium" color="gray0" weight="regular">
						<Trans
							i18nKey="label.restore_select_account_row_2"
							defaults="<bold>Note</bold> that all the mails, appointments, contacts, and settings of the account will be restored, as they were at the chosen timestamp."
							components={{ bold: <strong /> }}
						/>
					</ds-text>
				</div>
				<div className={styles.tableArea}>
					<DataTableRoot
						data={accounts}
						columns={columns}
						getRowId={buildAccountRowId}
						primaryColumnId="account"
						getRowLabel={(account) => account.name}
						enableSorting={false}
						manualSorting
						manualPagination
						manualFiltering
						rowCount={totalRowCount}
						enableRowSelection
						enableSelectAllPageRows={false}
						state={{ pagination, rowSelection }}
						onPaginationChange={setPagination}
						onRowSelectionChange={handleRowSelectionChange}
					>
						<DataTableLiveRegion />
						<DataTableToolbar>
							<DataTableSearch
								value={searchString}
								onSearchChange={setSearchString}
								label={t('label.filter_account_list', 'Filter Account List')}
								placeholder={t('label.filter_account_list', 'Filter Account List')}
							/>
						</DataTableToolbar>
						<DataTableTable
							aria-label={t('label.restore_account', 'Restore Account')}
							status={tableStatus}
							onRetry={() => {
								refetch().catch(() => {});
							}}
							onRowClick={selectAccount}
							emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
							// An empty string suppresses the default "create a new item" hint, which does not apply here.
							emptyDescription=""
							errorTitle={t('label.something_went_wrong', 'Something went wrong')}
							errorDescription={t(
								'label.could_not_load_backup_accounts',
								'We could not load the backup accounts. Try again.',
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
	);
};
