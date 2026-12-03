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
	DataTableSearch,
	DataTableTable,
	DataTableTableFooter,
	DataTableToolbar,
	removeFilterChip,
	StatusBadge,
} from '@zextras/ui-components';
import {
	buildSearchFilterQuery,
	COS_SEARCH_ATTRIBUTES,
	enumFilterValues,
	replaceHistory,
	resolveTableStatus,
	statusFilterToLdap,
	useCosList,
	useDebouncedValue,
} from '@zextras/ui-shared';
import { noop } from 'lodash-es';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import {
	ASC,
	CREATE_NEW_COS_ROUTE_ID,
	DESC,
	GENERAL_INFORMATION,
	RECORD_DISPLAY_LIMIT,
} from '../../../constants';
import { useQueryErrorSnackbar } from '../../../hooks/use-query-error-snackbar';
import { useServerTableState } from '../../../hooks/use-server-table-state';
import { getCosStatusBadgeTone, getStatusDisplay } from '../../../utils/status';
import styles from './cos-list.module.css';
import { CosRowItem, flattenCosAttributes } from './cos-list-row';

const COS_LIST_ATTRS = 'cn,description,zimbraCosStatus,zimbraId,zimbraCosType';

const COS_SORTABLE_IDS = new Set(['name']);

const NAME_SORT: Array<{ id: string; desc: boolean }> = [{ id: 'name', desc: false }];

type CosSortState = Array<{ id: string; desc: boolean }>;

type CosListEntry = {
	id: string;
	name: string;
	a?: Array<{ n: string; _content: string }>;
};

type CosListData = {
	coses: Array<CosListEntry>;
	total: number;
};

const COS_STATUS_IDS = [
	'active',
	'maintenance',
	'locked',
	'closed',
	'pending',
	'lockout',
	'suspended',
] as const;

function selectCosListWithTotal(res: { cos?: Array<CosListEntry>; searchTotal?: number }): CosListData {
	return {
		coses: res?.cos ?? [],
		total: res?.searchTotal ?? 0,
	};
}

function sortingToCosParams(sorting: CosSortState): {
	sortBy: string;
	sortAscending: typeof ASC | typeof DESC;
} {
	const entry = sorting.find((item) => COS_SORTABLE_IDS.has(item.id)) ?? NAME_SORT[0];
	return {
		sortBy: 'cn',
		sortAscending: entry.desc ? DESC : ASC,
	};
}

type CosCellProps = {
	row: { original: CosRowItem };
};

const CosNameCell = ({ row }: CosCellProps) => (
	<ds-text as="span" size="small" color="gray0" weight="regular">
		{row.original.name || ' '}
	</ds-text>
);

const CosStatusCell = ({ row }: CosCellProps) => {
	const { t } = useTranslation();
	const status = row.original.zimbraCosStatus;
	const { label: statusLabel } = getStatusDisplay(status, t);
	return <StatusBadge tone={getCosStatusBadgeTone(status)} label={statusLabel} />;
};

const CosDescriptionCell = ({ row }: CosCellProps) => {
	const description = row.original.description || '\u00a0';
	return (
		<ds-text as="span" size="small" weight="light" color="gray0">
			{description}
		</ds-text>
	);
};

export const CosList = () => {
	const [t] = useTranslation();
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

	const statusFilter = statusFilterToLdap(enumFilterValues(filters, 'status'), 'zimbraCosStatus');
	const debouncedSearch = useDebouncedValue(searchString, 700);
	const searchQuery = buildSearchFilterQuery(
		debouncedSearch,
		statusFilter,
		'',
		COS_SEARCH_ATTRIBUTES,
	);
	const { sortBy, sortAscending } = sortingToCosParams(sorting);

	const { data, isPending, isError, error, refetch } = useCosList({
		query: searchQuery,
		offset: pagination.pageIndex * pagination.pageSize,
		limit: pagination.pageSize,
		sortBy,
		sortAscending,
		attrs: COS_LIST_ATTRS,
		select: selectCosListWithTotal,
	});

	const { data: allCosData } = useCosList({
		query: '',
		offset: 0,
		limit: 1,
		sortBy: 'cn',
		sortAscending: ASC,
		attrs: COS_LIST_ATTRS,
		select: selectCosListWithTotal,
	});

	if (data?.total !== totalRowCount) {
		setTotalRowCount(data?.total);
	}

	useQueryErrorSnackbar(error);

	const coses: Array<CosRowItem> = (data?.coses ?? []).map(flattenCosAttributes);
	const totalCos = data?.total ?? 0;
	const totalCosCatalog = allCosData?.total ?? 0;
	const tableStatus = resolveTableStatus(isPending, isError, coses.length);

	function openCosGeneralInformation(cos: CosRowItem): void {
		replaceHistory(`/${cos.id}/${GENERAL_INFORMATION}`);
	}

	function handleSortingChange(
		updater: CosSortState | ((prev: CosSortState) => CosSortState),
	): void {
		setSorting((prev) => {
			const next = typeof updater === 'function' ? updater(prev) : updater;
			const sortableOnly = next.filter((entry) => COS_SORTABLE_IDS.has(entry.id)).slice(0, 1);
			return sortableOnly.length > 0 ? sortableOnly : NAME_SORT;
		});
	}

	const filterDefs: Array<DataTableFilterDef> = [
		{
			id: 'status',
			label: t('label.status', 'Status'),
			type: 'enum',
			options: COS_STATUS_IDS.map((value) => {
				const { label } = getStatusDisplay(value, t);
				return { label, value };
			}),
		},
	];

	const columns: Array<DataTableColumnDef<CosRowItem>> = [
		{
			id: 'name',
			accessorKey: 'name',
			header: t('label.Cos_name', 'Cos Name'),
			enableSorting: true,
			meta: { width: '30%', fixed: true, primary: true, copyable: true },
			cell: CosNameCell,
		},
		{
			id: 'status',
			accessorFn: (row) => row.zimbraCosStatus,
			header: t('label.status', 'Status'),
			enableSorting: false,
			meta: { width: '12rem' },
			cell: CosStatusCell,
		},
		{
			id: 'description',
			accessorFn: (row) => row.description,
			header: t('label.description', 'Description'),
			enableSorting: false,
			meta: { width: '40%' },
			cell: CosDescriptionCell,
		},
	];

	const filterChips = buildFilterChips(filters, filterDefs);
	const showPaginationControls = totalCos > RECORD_DISPLAY_LIMIT;

	return (
		<div className={styles.page}>
			<div className={styles.headerOuterRow}>
				<div className={styles.headerBar}>
					<div className={styles.headerRow}>
						<div className={styles.headerSide}>
							<div className={styles.headerTitles}>
								<ds-text as="h1" size="medium" weight="bold" color="gray0">
									{t('label.Cos_list', 'COS List')}
								</ds-text>
								<ds-text as="p" size="small" weight="light" color="gray1">
									{t('label.cos_count', '{{count}} COS', {
										count: totalCosCatalog,
									})}
								</ds-text>
							</div>
						</div>
						<div className={styles.headerActions}>
							<Button
								color="primary"
								icon="Plus"
								iconPlacement="left"
								label={t('label.create_cos', 'Create COS')}
								style={{ textTransform: 'none' }}
								onClick={(): void => {
									replaceHistory(`/${CREATE_NEW_COS_ROUTE_ID}`);
								}}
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
								data={coses}
								columns={columns}
								getRowId={(row) => row.id}
								primaryColumnId="name"
								getRowLabel={(cos) => cos.name}
								manualSorting
								manualPagination
								manualFiltering
								rowCount={totalCos}
								persistenceKey="admin.cos.cos-list"
								state={{ sorting, pagination }}
								onSortingChange={handleSortingChange}
								onPaginationChange={setPagination}
							>
								<DataTableLiveRegion />
								<DataTableToolbar>
									<DataTableSearch
										value={searchString}
										onSearchChange={setSearchString}
										placeholder={t(
											'label.i_am_looking_for_this_Cos',
											`I'm looking for this Cos…`,
										)}
										label={t(
											'label.i_am_looking_for_this_Cos',
											`I'm looking for this Cos…`,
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
									aria-label={t('label.Cos_list', 'COS List')}
									status={tableStatus}
									onRetry={() => {
										void refetch();
									}}
									onRowClick={openCosGeneralInformation}
									emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
									emptyDescription={
										<Trans
											i18nKey="label.create_Cos_list_msg"
											defaults="You can create a new Cos by clicking on <bold>Create</bold> button on header menu"
											components={{ bold: <strong /> }}
										/>
									}
									errorTitle={t('label.something_went_wrong', 'Something went wrong')}
									errorDescription={t(
										'label.error_loading_cos_list',
										'Failed to load COS list. Please try again.',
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
		</div>
	);
};
