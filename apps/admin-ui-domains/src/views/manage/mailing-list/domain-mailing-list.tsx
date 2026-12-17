/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
	buildFilterChips,
	Button,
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
	ModalOverlay,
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
import {
	type AccountListEntry,
	parseAccountListDirectory,
	useAccountListDirectory,
} from '../../../services/use-account-list-directory';
import { CreateMailingList } from './create-mailing-list/create-mailing-list';
import { useCreateMailingListFlow } from './create-mailing-list/use-create-mailing-list-flow';
import {
	type DistributionListRowItem,
	flattenDistributionListAttributes,
} from './distribution-list-row';
import { EditDistributionList } from './edit-distribution-list/edit-distribution-list';
import styles from './mailing-list.module.css';

const DL_LIST_ATTRS =
	'displayName,zimbraId,zimbraMailHost,uid,description,zimbraMailStatus,zimbraHideInGal';

const DL_LIST_TYPES = 'distributionlists,dynamicgroups';

const ADMIN_GROUP_EXCLUSION = '(&(!(zimbraIsAdminGroup=TRUE)))';

const DL_SORTABLE_IDS = new Set(['displayName', 'name']);

const DISPLAY_NAME_SORT: Array<{ id: string; desc: boolean }> = [
	{ id: 'displayName', desc: false },
];

const MAIL_STATUS_OPTIONS = [
	{ value: 'enabled', labelKey: 'domain.mailingList.canReceive', labelDefault: 'Can Receive' },
	{ value: 'disabled', labelKey: 'domain.mailingList.cantReceive', labelDefault: "Can't Receive" },
] as const;

type DlSortState = Array<{ id: string; desc: boolean }>;

type DlListData = {
	lists: Array<AccountListEntry>;
	total: number;
};

function selectDlListWithTotal(res: { searchTotal?: number }): DlListData {
	return {
		lists: parseAccountListDirectory(res),
		total: res?.searchTotal ?? 0,
	};
}

function withAdminGroupExclusion(searchQuery: string): string {
	return `${searchQuery}${ADMIN_GROUP_EXCLUSION}`;
}

function sortingToDlParams(sorting: DlSortState): {
	sortBy: string;
	sortAscending: typeof ASC | typeof DESC;
} {
	const entry = sorting.find((item) => DL_SORTABLE_IDS.has(item.id)) ?? DISPLAY_NAME_SORT[0];
	return {
		sortBy: entry.id,
		sortAscending: entry.desc ? DESC : ASC,
	};
}

type DlCellProps = {
	row: { original: DistributionListRowItem };
};

const DlDisplayNameCell = ({ row }: DlCellProps) => (
	<ds-text as="span" size="small" color="gray0" weight="regular">
		{row.original.displayName || ' '}
	</ds-text>
);

const DlAddressCell = ({ row }: DlCellProps) => (
	<ds-text as="span" size="small" color="gray0" weight="light">
		{row.original.name || '\u00a0'}
	</ds-text>
);

const DlStatusCell = ({ row }: DlCellProps) => {
	const [t] = useTranslation();
	const status = row.original.zimbraMailStatus;
	const label =
		status === 'enabled'
			? t('domain.mailingList.canReceive', 'Can Receive')
			: t('domain.mailingList.cantReceive', "Can't Receive");
	return (
		<ds-text as="span" size="small" color="gray0" weight="light">
			{label}
		</ds-text>
	);
};

const DlDynamicCell = ({ row }: DlCellProps) => {
	const [t] = useTranslation();
	return (
		<ds-text as="span" size="small" color="gray0" weight="light">
			{row.original.dynamic ? t('label.yes', 'Yes') : t('label.no', 'No')}
		</ds-text>
	);
};

const DlGalCell = ({ row }: DlCellProps) => {
	const [t] = useTranslation();
	const visibleInGal = row.original.zimbraHideInGal !== 'TRUE';
	return (
		<ds-text as="span" size="small" color="gray0" weight="light">
			{visibleInGal ? t('label.yes', 'Yes') : t('label.no', 'No')}
		</ds-text>
	);
};

const DlDescriptionCell = ({ row }: DlCellProps) => {
	const description = row.original.description || '\u00a0';
	return (
		<ds-text as="span" size="small" weight="light" color="gray0">
			{description}
		</ds-text>
	);
};

export const DomainMailingList = () => {
	const [t] = useTranslation();
	const { domainId } = useParams();
	const { data: domain, isPlaceholderData } = useSelectedDomain();
	const domainName = domain?.name;
	const domainLoading = !domain || isPlaceholderData;

	const [selectedMailingList, setSelectedMailingList] = useState<DistributionListRowItem>(
		{} as DistributionListRowItem,
	);
	const [showMailingListDetailView, setShowMailingListDetailView] = useState(false);
	const [showCreateMailingListView, setShowCreateMailingListView] = useState(false);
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
		resetKey: domainId,
		pageSize: RECORD_DISPLAY_LIMIT,
		initialSorting: DISPLAY_NAME_SORT,
		totalRowCount,
	});

	const statusFilter = statusFilterToLdap(
		enumFilterValues(filters, 'status'),
		'zimbraMailStatus',
	);
	const debouncedSearch = useDebouncedValue(searchString, 700);
	const searchQuery = withAdminGroupExclusion(
		buildSearchFilterQuery(debouncedSearch, statusFilter),
	);
	const { sortBy, sortAscending } = sortingToDlParams(sorting);

	const { data, isPending, isError, error, refetch } = useAccountListDirectory(
		{
			attr: DL_LIST_ATTRS,
			type: DL_LIST_TYPES,
			domainName,
			query: searchQuery,
			offset: pagination.pageIndex * pagination.pageSize,
			limit: pagination.pageSize,
			sortBy,
			sortAscending,
			select: selectDlListWithTotal,
		},
		!!domainName,
	);

	const { data: allListsData } = useAccountListDirectory(
		{
			attr: DL_LIST_ATTRS,
			type: DL_LIST_TYPES,
			domainName,
			query: ADMIN_GROUP_EXCLUSION,
			offset: 0,
			limit: 1,
			sortBy: 'displayName',
			sortAscending: ASC,
			select: selectDlListWithTotal,
		},
		!!domainName,
	);

	if (data?.total !== totalRowCount) {
		setTotalRowCount(data?.total);
	}

	useQueryErrorSnackbar(error);

	const { createList, isCreating } = useCreateMailingListFlow((): void => {
		setShowCreateMailingListView(false);
	});

	function openDetailView(list: DistributionListRowItem): void {
		setSelectedMailingList(list);
		setShowMailingListDetailView(true);
	}

	function handleSortingChange(
		updater: DlSortState | ((prev: DlSortState) => DlSortState),
	): void {
		setSorting((prev) => {
			const next = typeof updater === 'function' ? updater(prev) : updater;
			const sortableOnly = next.filter((entry) => DL_SORTABLE_IDS.has(entry.id)).slice(0, 1);
			return sortableOnly.length > 0 ? sortableOnly : DISPLAY_NAME_SORT;
		});
	}

	const lists: Array<DistributionListRowItem> = (data?.lists ?? []).map(
		flattenDistributionListAttributes,
	);
	const totalLists = data?.total ?? 0;
	const totalListsCatalog = allListsData?.total ?? 0;
	const tableStatus = resolveTableStatus(isPending, isError, lists.length);

	const filterDefs: Array<DataTableFilterDef> = [
		{
			id: 'status',
			label: t('label.status', 'Status'),
			type: 'enum',
			options: MAIL_STATUS_OPTIONS.map((option) => ({
				label: t(option.labelKey, option.labelDefault),
				value: option.value,
			})),
		},
	];

	const rowActions: Array<DataTableRowAction> = [
		{ id: 'edit', label: t('label.edit_mailing_list', 'Edit mailing list') },
	];

	const columns: Array<DataTableColumnDef<DistributionListRowItem>> = [
		{
			id: 'displayName',
			accessorKey: 'displayName',
			header: t('label.display_name', 'DisplayName'),
			enableSorting: true,
			meta: { width: '20%', fixed: true, primary: true, copyable: true },
			cell: DlDisplayNameCell,
		},
		{
			id: 'name',
			accessorKey: 'name',
			header: t('label.address', 'Address'),
			enableSorting: true,
			meta: { width: '20%', fixed: true, copyable: true },
			cell: DlAddressCell,
		},
		{
			id: 'status',
			accessorFn: (row) => row.zimbraMailStatus,
			header: t('label.status', 'Status'),
			enableSorting: false,
			meta: { width: '15%' },
			cell: DlStatusCell,
		},
		{
			id: 'dynamic',
			accessorFn: (row) => row.dynamic,
			header: t('label.dynamic', 'Dynamic'),
			enableSorting: false,
			meta: { width: '7%' },
			cell: DlDynamicCell,
		},
		{
			id: 'gal',
			accessorFn: (row) => row.zimbraHideInGal,
			header: t('label.gal', 'GAL'),
			enableSorting: false,
			meta: { width: '7%' },
			cell: DlGalCell,
		},
		{
			id: 'description',
			accessorFn: (row) => row.description,
			header: t('label.description', 'Description'),
			enableSorting: false,
			meta: { width: '15%' },
			cell: DlDescriptionCell,
		},
	];

	const filterChips = buildFilterChips(filters, filterDefs);
	const showPaginationControls = totalLists > RECORD_DISPLAY_LIMIT;

	return (
		<div className={styles.page}>
			<div className={styles.headerOuterRow}>
				<div className={styles.headerBar}>
					<div className={styles.headerRow}>
						<div className={styles.headerSide}>
							<div className={styles.headerTitles}>
								<ds-text as="h1" size="medium" weight="bold" color="gray0">
									{t('label.distribution_list', 'Distribution List')}
								</ds-text>
								<ds-text as="p" size="small" weight="light" color="gray1">
									{t('label.mailing_list_count', '{{count}} distribution lists', {
										count: totalListsCatalog,
									})}
								</ds-text>
							</div>
						</div>
						<div className={styles.headerActions}>
							<Button
								color="primary"
								icon="Plus"
								iconPlacement="left"
								label={t('label.create_mailing_list', 'Create distribution list')}
								style={{ textTransform: 'none' }}
								disabled={domainLoading}
								onClick={(): void => setShowCreateMailingListView(true)}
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
								data={lists}
								columns={columns}
								getRowId={(row) => row.id}
								primaryColumnId="displayName"
								getRowLabel={(list) => list.displayName || list.name}
								manualSorting
								manualPagination
								manualFiltering
								rowCount={totalLists}
								persistenceKey="admin.domains.mailing-list"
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
											'label.i_am_looking_for_this_mailing_list',
											`I'm looking for this mailing list…`,
										)}
										label={t(
											'label.i_am_looking_for_this_mailing_list',
											`I'm looking for this mailing list…`,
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
									aria-label={t('label.distribution_list', 'Distribution List')}
									status={tableStatus}
									onRetry={() => {
										void refetch();
									}}
									onRowClick={openDetailView}
									emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
									emptyDescription={
										<Trans
											i18nKey="label.create_distribution_list_msg"
											defaults="You can create a new Distribution List by clicking on <bold>Create</bold> button (upper left corner) or on the Add (<bold>+</bold>) button up here"
											components={{ bold: <strong /> }}
										/>
									}
									errorTitle={t('label.something_went_wrong', 'Something went wrong')}
									errorDescription={t(
										'label.error_loading_mailing_list',
										'Failed to load mailing lists. Please try again.',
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
							{showMailingListDetailView && (
								<ModalOverlay
									open={showMailingListDetailView}
									label={selectedMailingList.name}
									maxWidth="58.75rem"
								>
									<EditDistributionList
										selectedMailingList={selectedMailingList}
										setShowMailingListDetailView={setShowMailingListDetailView}
									/>
								</ModalOverlay>
							)}
						</div>
					</div>
				</div>
			</div>
			{showCreateMailingListView && (
				<ModalOverlay
					open={showCreateMailingListView}
					label={t('label.new_distribution_list', 'New Distribution List')}
					maxWidth="58.75rem"
				>
					<CreateMailingList
						setShowCreateMailingListView={setShowCreateMailingListView}
						createList={createList}
						isLoading={isCreating}
					/>
				</ModalOverlay>
			)}
		</div>
	);
};
