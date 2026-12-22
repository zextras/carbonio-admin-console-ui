/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
/* eslint-disable-next-line @typescript-eslint/triple-slash-reference */
/// <reference path="./css-modules.d.ts" />

// global definitions
export * from './global';
export * from './theme/theme';

// Web components setup (imports theme CSS)
export * from './web-components';
export { type IconName } from './web-components/icon-registry';
/** Basic components */
export * from './components/basic/button/button';
export * from './components/basic/copy-to-clipboard-button/copy-to-clipboard-button';
export * from './components/basic/Link';

/** Layout components */
export * from './components/layout/Container';
export * from './components/layout/form-page-layout';
export * from './components/layout/Padding';
export * from './components/layout/Row';
export {
  Section,
  type SectionProps,
  WizardInSection,
  type WizardInSectionProps,
} from './components/layout/Section';

/** Inputs components */
export * from './components/inputs/Checkbox';
export {
  ChipInput,
  type ChipInputProps,
  type ChipItem,
} from './components/inputs/chipInput/ChipInput';
export * from './components/inputs/combobox-input';
export * from './components/inputs/DatePicker';
export * from './components/inputs/IconCheckbox';
export * from './components/inputs/labeled-value';
export * from './components/inputs/LegacyInput';
export {
  LegacySelect,
  type LegacySelectProps,
  type MultipleSelectionOnChange,
  type SingleSelectionOnChange,
} from './components/inputs/LegacySelect';
export * from './components/inputs/number-input';
export * from './components/inputs/password-input';
export * from './components/inputs/plain-switch';
export * from './components/inputs/plain-textarea';
export { Radio, type RadioProps } from './components/inputs/Radio';
export { RadioGroup, type RadioGroupProps } from './components/inputs/RadioGroup';
export * from './components/inputs/select';
export * from './components/inputs/Switch';
export * from './components/inputs/text-input';

/** navigation components */
export * from './components/navigation/route-leaving-guard';
export * from './components/navigation/TabBar';

/** custom components */
export * from './components/custom/box-layout';
export * from './components/custom/breadcrumbs-utils';
export {
  type ClickableRow,
  ClickableRowFactory,
  type ClickableRowFactoryProps,
} from './components/custom/clickable-row-factory';
export * from './components/custom/custom-table-header-factory';
export * from './components/custom/displayer';
export * from './components/custom/horizontal-wizard-layout';
export {
  type TRow as HoverableRow,
  default as HoverableRowFactory,
  type HoverableRowProps,
} from './components/custom/hoverable-row-factory';
export * from './components/custom/inherited-switch';
export * from './components/custom/list-items';
export * from './components/custom/list-panel-item';
export * from './components/custom/list-row';
export * from './components/custom/modal-overlay';
export * from './components/custom/notification-detail';
export * from './components/custom/notification-view';
export * from './components/custom/page-header';
export * from './components/custom/paging';
export * from './components/custom/primary-bar-tooltip';
export * from './components/custom/setting-layout';
export * from './components/custom/track-number-per-page';

/** display components */
export * from './components/display/Chip';
export * from './components/display/CustomChip';
export {
  type DataTableBulkAction,
  type DataTableBulkJobState,
  type DataTableBulkVariant,
  type DataTableCellEditCommit,
  type DataTableColumnDef,
  type DataTableColumnMeta,
  type DataTableDateFilterValue,
  type DataTableEditingState,
  type DataTableEnumFilterValue,
  type DataTableFeatures,
  dataTableFeatures,
  type DataTableFilterChip,
  type DataTableFilterDef,
  type DataTableFilterOption,
  type DataTableFiltersState,
  type DataTableFilterValue,
  type DataTablePeekField,
  type DataTableRangeFilterValue,
  type DataTableRowAction,
  type DataTableStatus,
} from './components/display/data-table';
export * from './components/display/dropdown';
export * from './components/display/List/List';
export * from './components/display/ListItem';
export * from './components/display/Popper';
export {
  getStatusBadgeTone,
  StatusBadge,
  type StatusBadgeProps,
  type StatusBadgeTone,
} from './components/display/status-badge';
export {
  Table,
  type TableProps,
  type THeader,
  type THeaderProps,
  type TRow,
} from './components/display/Table';

/**
 * Composable DataTable parts (Root + parts composition). The legacy
 * monolithic `DataTable` orchestrator was removed; compose `DataTableRoot`
 * with the parts below instead.
 */
export {
  type DataTableBulkActionEvent,
  DataTableBulkBar,
  type DataTableBulkBarProps,
} from './components/display/data-table/bulk/bulk-bar';
export {
  DataTableBulkJob,
  type DataTableBulkJobProps,
} from './components/display/data-table/bulk/bulk-job';
export {
  DataTableConfirmDialog,
  type DataTableConfirmDialogProps,
} from './components/display/data-table/bulk/confirm-dialog';
export {
  DataTableSelectAllMatching,
  type DataTableSelectAllMatchingProps,
} from './components/display/data-table/bulk/select-all-matching';
export {
  DataTableUndoToast,
  type DataTableUndoToastProps,
} from './components/display/data-table/bulk/undo-toast';
export { DataTableQuotaBar } from './components/display/data-table/cell-ui/quota-bar';
export {
  DataTableStatusBadge,
  type DataTableStatusBadgeVariant,
} from './components/display/data-table/cell-ui/status-badge';
export {
  createDataTableColumnHelper,
  useDataTable,
} from './components/display/data-table/create-data-table';
export { useDataTableContext } from './components/display/data-table/data-table-contexts';
export {
  DataTableRoot,
  type DataTableRootProps,
} from './components/display/data-table/data-table-root';
export { DataTableLiveRegion } from './components/display/data-table/live-region';
export {
  buildFilterChips,
  removeFilterChip,
} from './components/display/data-table/models/filter-model';
export {
  DataTablePagination,
  type DataTablePaginationProps,
} from './components/display/data-table/pagination';
export {
  DataTablePeekPanel,
  type DataTablePeekPanelProps,
} from './components/display/data-table/peek-panel';
export {
  DataTableStaleBanner,
  type DataTableStaleBannerProps,
} from './components/display/data-table/stale-banner';
export { DataTableTable, type DataTableTableProps } from './components/display/data-table/table';
export { DataTableTableFooter } from './components/display/data-table/table-footer';
export type {
  DataTableDensity,
  DataTableUndoToastState,
} from './components/display/data-table/table-ui-store';
export {
  DataTableCustomize,
  type DataTableCustomizeProps,
  type DataTableWidth,
} from './components/display/data-table/toolbar/customize';
export { DataTableFilterChips } from './components/display/data-table/toolbar/filter-chips';
export {
  DataTableFilters,
  type DataTableFiltersProps,
} from './components/display/data-table/toolbar/filters';
export { DataTableSearch } from './components/display/data-table/toolbar/search';
export { DataTableToolbar } from './components/display/data-table/toolbar/toolbar';
export * from './components/display/Tooltip';

/** Feedback components */
export { Banner, type BannerProps } from './components/feedback/banner/Banner';
export {
  DashboardBanner,
  type DashboardBannerAction,
  type DashboardBannerProps,
} from './components/feedback/dashboard-banner/dashboard-banner';
export {
  LicenseBanner,
  type LicenseBannerProps,
} from './components/feedback/license-banner/license-banner';
export * from './components/feedback/Modal';
export * from './components/feedback/quota/Quota';
export * from './components/feedback/snackbar/snackbar';

/** Utilities components */
export * from './components/custom/hwizard';
export * from './components/custom/hwizard-v2';
export * from './components/utilities/Collapse';
export * from './components/utilities/ModalManager';
export * from './components/utilities/snackbar-manager';
export * from './hooks/use-wizard-v2';
export * from './hooks/usewizard';
export * from './theme/theme-utils';
export type { AnyColor } from './types/utils';
export { getFieldErrorProps } from './utils/field-error';
export {
  type CloseSnackbarFn,
  type CreateSnackbarFn,
  type CreateSnackbarFnArgs,
  useSnackbar,
} from '@zextras/ui-shared';
