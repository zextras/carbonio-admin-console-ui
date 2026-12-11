/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
  FilterFnOption,
  OnChangeFn,
  PaginationState,
  Row,
  RowData,
  RowSelectionState,
  SortingState,
  Updater,
} from '@tanstack/react-table';
import { functionalUpdate } from '@tanstack/react-table';
import clsx from 'clsx';
import { Children, isValidElement, type ReactNode, useEffect, useLayoutEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useDataTable } from './create-data-table';
import styles from './data-table.module.css';
import { useDataTableContext } from './data-table-contexts';
import type { DataTableFeatures } from './data-table-features';
import {
  ACTIONS_COLUMN_ID,
  buildDefaultColumnOrder,
  resolveColumnId,
  SELECT_COLUMN_ID,
} from './models/customize-model';
import {
  loadPersistedLayoutForTable,
  type PersistedDataTableLayout,
  writePersistedLayout,
} from './models/layout-persistence';
import { getCellDisplayValue } from './models/row-ui';
import type { DataTableRowAction, DataTableState } from './models/types';
import { DataTablePeekPanel } from './peek-panel';
import {
  DataTableDirectRowAction,
  DataTableRowActions,
  type DataTableRowActionsMode,
} from './row-ui/row-actions';
import { SelectionCheckbox } from './row-ui/selection-checkbox';
import { type DataTableTableConfig, TableConfigProvider } from './table-config-context';
import {
  type DataTableUiStore,
  TableUiProvider,
  useTableUi,
  useTableUiStore,
} from './table-ui-store';
import type { DataTableColumnDef, DataTableColumnMeta } from './types';

function isPeekPanelElement(child: ReactNode): boolean {
  return (
    isValidElement(child) &&
    (child.type === DataTablePeekPanel ||
      (typeof child.type === 'function' &&
        'displayName' in child.type &&
        child.type.displayName === 'DataTablePeekPanel'))
  );
}

/**
 * Peek must sit beside the vertical chrome stack (not as a row sibling of
 * toolbar/table/pagination), otherwise `.shellWithPeek` collapses the table.
 */
function partitionPeekChildren(children: ReactNode): {
  mainChildren: Array<ReactNode>;
  peekChildren: Array<ReactNode>;
} {
  const mainChildren: Array<ReactNode> = [];
  const peekChildren: Array<ReactNode> = [];
  Children.forEach(children, (child) => {
    if (isPeekPanelElement(child)) {
      peekChildren.push(child);
    } else {
      mainChildren.push(child);
    }
  });
  return { mainChildren, peekChildren };
}

export type DataTableRootProps<TData extends RowData> = {
  data: Array<TData>;
  columns: Array<DataTableColumnDef<TData>>;
  getRowId?: (row: TData, index: number) => string;
  enableSorting?: boolean;
  enableMultiSort?: boolean;
  enableRowSelection?: boolean;
  /**
   * When row selection is on, show the header “select all rows on this page”
   * checkbox. Defaults to true. Set false to keep per-row checkboxes only.
   */
  enableSelectAllPageRows?: boolean;
  rowActions?: Array<DataTableRowAction>;
  onRowAction?: (payload: { action: DataTableRowAction; row: TData }) => void;
  /**
   * How the sticky actions column renders. `'menu'` (default) opens a kebab
   * dropdown; `'direct'` shows an arrow that fires the first action immediately.
   */
  rowActionsMode?: DataTableRowActionsMode;
  /** Accessible name for the sticky actions column header (defaults to visually empty). */
  actionsColumnLabel?: string;
  /**
   * View-supplied row label resolver used for row/action aria-labels. Falls
   * back to the primary column display value, then to the row id.
   */
  getRowLabel?: (row: TData) => string;
  /** Defaults to true (server-side friendly). */
  manualSorting?: boolean;
  /** Defaults to true (server-side friendly). */
  manualPagination?: boolean;
  /** Defaults to true (server-side friendly); the footer counts client-side when false. */
  manualFiltering?: boolean;
  rowCount?: number;
  /** Filter function for client-side search; only applied when not manualFiltering. */
  globalFilterFn?: FilterFnOption<DataTableFeatures, TData>;
  /** Column ids used by client-side search when `manualFiltering` is false. */
  searchColumnIds?: Array<string>;
  /** Column id to pin sticky on the left (identity / primary column). */
  primaryColumnId?: string;
  /**
   * Controlled table state slices. NOTE: `columnPinning` is derived from the
   * selection/actions/primary configuration and is Root-owned — a consumer
   * supplied `columnPinning` is ignored, and parts must not call pinning
   * APIs (layout pinning is Root's responsibility).
   */
  state?: Partial<DataTableState>;
  initialState?: Partial<DataTableState>;
  onSortingChange?: OnChangeFn<SortingState>;
  onPaginationChange?: OnChangeFn<PaginationState>;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  onColumnVisibilityChange?: OnChangeFn<ColumnVisibilityState>;
  onColumnOrderChange?: OnChangeFn<ColumnOrderState>;
  /**
   * Opt-in browser persistence for Customize layout prefs (column visibility,
   * column order, density). When set, Root owns those slices (hydrated from /
   * written to localStorage). Consumer `state.columnVisibility` /
   * `state.columnOrder` are ignored; change handlers still fire. Stable per
   * table identity, e.g. `admin.domains.manage-accounts`.
   */
  persistenceKey?: string;
  children: ReactNode;
};

function resolveDataColumnIds<TData extends RowData>(
  columns: Array<DataTableColumnDef<TData>>,
): Array<string> {
  return columns.flatMap((column) => {
    const id = resolveColumnId(column);
    return id ? [id] : [];
  });
}

function loadLayoutSeed<TData extends RowData>(
  props: DataTableRootProps<TData>,
): PersistedDataTableLayout | null {
  if (!props.persistenceKey) {
    return null;
  }
  const primaryColumnId = resolvePrimaryColumnId(props.columns, props.primaryColumnId);
  return loadPersistedLayoutForTable(
    props.persistenceKey,
    resolveDataColumnIds(props.columns),
    primaryColumnId,
    props.enableRowSelection ?? false,
    (props.rowActions?.length ?? 0) > 0,
  );
}

function resolvePrimaryColumnId<TData extends RowData>(
  columns: Array<DataTableColumnDef<TData>>,
  primaryColumnId: string | undefined,
): string | undefined {
  if (primaryColumnId) {
    return primaryColumnId;
  }
  const withMeta = columns.find((column) => {
    const meta = column.meta as DataTableColumnMeta | undefined;
    return meta?.primary === true;
  });
  if (withMeta) {
    return withMeta.id ?? ('accessorKey' in withMeta ? String(withMeta.accessorKey) : undefined);
  }
  const first = columns[0];
  if (!first) {
    return undefined;
  }
  return first.id ?? ('accessorKey' in first ? String(first.accessorKey) : undefined);
}

function defaultGetRowId<TData extends RowData>(row: TData, index: number): string {
  const id = (row as Record<string, unknown>).id;
  if (typeof id === 'string' || typeof id === 'number' || typeof id === 'bigint') {
    return String(id);
  }
  return String(index);
}

type SelectRowCellProps<TData extends RowData> = {
  row: Row<DataTableFeatures, TData>;
  uiStore: DataTableUiStore;
  selectRowLabel: string;
};

/**
 * Store-aware row checkbox: while "select all matching" is active every
 * row renders checked (the flag spans pages the selection state has
 * never seen), and unchecking any row breaks the flag down to an
 * explicit selection of the remaining page rows. The checked state is
 * derived inside a `table.Subscribe` render prop on purpose: under the
 * React Compiler a cell whose inputs keep stable identities (row, table,
 * labels) and that holds no selection subscription simply never
 * re-renders on a selection change, so `row.getIsSelected()` never
 * re-runs and a plain prop would keep the checkbox at its mount-time
 * value. The flag path stayed correct only because `useTableUi`
 * re-renders the cell when the flag flips. The Subscribe render prop
 * re-runs on every store emit that changes the row's selection slice,
 * so the checkbox always sees a fresh value.
 */
const SelectRowCell = <TData extends RowData>({
  row,
  uiStore,
  selectRowLabel,
}: SelectRowCellProps<TData>) => {
  const table = useDataTableContext<TData>();
  const selectAllMatching = useTableUi((s) => s.selectAllMatching);
  return (
    <table.Subscribe selector={(state) => state.rowSelection[row.id] === true}>
      {(isSelected) => (
        <SelectionCheckbox
          aria-label={selectRowLabel}
          checked={isSelected || selectAllMatching}
          disabled={!row.getCanSelect()}
          onChange={(event) => {
            const checked = event.target.checked;
            if (selectAllMatching && !checked) {
              const next: RowSelectionState = {};
              table.getRowModel().rows.forEach((pageRow) => {
                if (pageRow.id !== row.id) {
                  next[pageRow.id] = true;
                }
              });
              table.setRowSelection(next);
              uiStore.getState().setSelectAllMatching(false);
              return;
            }
            row.getToggleSelectedHandler()(event);
          }}
        />
      )}
    </table.Subscribe>
  );
};

type SelectAllCellProps = {
  uiStore: DataTableUiStore;
  selectAllLabel: string;
};

/**
 * Store-aware header checkbox: while "select all matching" is active the
 * header renders checked even on pages the selection state has never
 * seen, and unchecking it clears the whole selection (flag included).
 * Like the row checkbox, the derived all/some page-rows state is read
 * inside a `table.Subscribe`: the header part only subscribes to
 * column-layout slices and the cell's inputs are identity-stable, so
 * under the React Compiler the cell never re-rendered on a selection
 * change and `table.getIsAllPageRowsSelected()` /
 * `getIsSomePageRowsSelected()` never re-ran. Here the selector re-runs
 * on every store emit and the render prop receives freshly derived
 * booleans, which is what makes the checkbox track page selection.
 */
const SelectAllCell = ({ uiStore, selectAllLabel }: SelectAllCellProps) => {
  const table = useDataTableContext();
  const selectAllMatching = useTableUi((s) => s.selectAllMatching);
  return (
    <table.Subscribe
      selector={(state) => {
        const pageRowIds = table.getRowModel().rows.map((pageRow) => pageRow.id);
        const allPageRowsSelected =
          pageRowIds.length > 0 && pageRowIds.every((id) => state.rowSelection[id] === true);
        const somePageRowsSelected =
          !allPageRowsSelected && pageRowIds.some((id) => state.rowSelection[id] === true);
        return [allPageRowsSelected, somePageRowsSelected] as const;
      }}
    >
      {([allPageRowsSelected, somePageRowsSelected]) => (
        <SelectionCheckbox
          aria-label={selectAllLabel}
          checked={allPageRowsSelected || selectAllMatching}
          indeterminate={somePageRowsSelected}
          onChange={(event) => {
            if (selectAllMatching && !event.target.checked) {
              table.resetRowSelection();
              uiStore.getState().setSelectAllMatching(false);
              return;
            }
            table.getToggleAllPageRowsSelectedHandler()(event);
          }}
        />
      )}
    </table.Subscribe>
  );
};

function buildSelectColumn<TData extends RowData>(options: {
  selectAllLabel: string;
  selectRowLabel: string;
  uiStore: DataTableUiStore;
  enableSelectAllPageRows: boolean;
}): DataTableColumnDef<TData> {
  return {
    id: SELECT_COLUMN_ID,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    header: () =>
      options.enableSelectAllPageRows ? (
        <SelectAllCell uiStore={options.uiStore} selectAllLabel={options.selectAllLabel} />
      ) : null,
    cell: ({ row }) => (
      <SelectRowCell
        row={row}
        uiStore={options.uiStore}
        selectRowLabel={options.selectRowLabel}
      />
    ),
  };
}

function resolveRowActions(
  actions: Array<DataTableRowAction>,
  row: unknown,
): Array<DataTableRowAction> {
  return actions.map((action) => ({
    id: action.id,
    label: action.label,
    danger: action.danger,
    disabled: action.disabled === true || action.isDisabled?.(row) === true,
    disabledTooltip: action.disabledTooltip,
  }));
}

type RowActionsCellProps<TData extends RowData> = {
  row: TData;
  actions: Array<DataTableRowAction>;
  getRowLabel: (row: TData) => string;
  onSelectAction: (action: DataTableRowAction, row: TData) => void;
  mode: DataTableRowActionsMode;
};

/**
 * Module-level cell component (S6478): each rendered cell owns its own
 * menu-open state, replacing the orchestrator's shared `menuRowId` state.
 * Direct mode skips the menu and fires the first action immediately.
 */
const RowActionsCell = <TData extends RowData>({
  row,
  actions,
  getRowLabel,
  onSelectAction,
  mode,
}: RowActionsCellProps<TData>) => {
  const rowLabel = getRowLabel(row);
  const resolvedActions = resolveRowActions(actions, row);
  if (mode === 'direct') {
    const action = resolvedActions[0];
    if (!action) {
      return null;
    }
    return (
      <DataTableDirectRowAction
        rowLabel={rowLabel}
        action={action}
        onSelect={(selected) => {
          onSelectAction(selected, row);
        }}
      />
    );
  }

  return (
    <RowActionsMenuCell
      row={row}
      actions={resolvedActions}
      rowLabel={rowLabel}
      onSelectAction={onSelectAction}
    />
  );
};

type RowActionsMenuCellProps<TData extends RowData> = {
  row: TData;
  actions: Array<DataTableRowAction>;
  rowLabel: string;
  onSelectAction: (action: DataTableRowAction, row: TData) => void;
};

const RowActionsMenuCell = <TData extends RowData>({
  row,
  actions,
  rowLabel,
  onSelectAction,
}: RowActionsMenuCellProps<TData>) => {
  const [open, setOpen] = useState(false);
  return (
    <DataTableRowActions
      rowLabel={rowLabel}
      actions={actions}
      open={open}
      onToggle={() => {
        setOpen((current) => !current);
      }}
      onClose={() => {
        setOpen(false);
      }}
      onSelect={(action) => {
        setOpen(false);
        onSelectAction(action, row);
      }}
    />
  );
};

function buildActionsColumn<TData extends RowData>(options: {
  actions: Array<DataTableRowAction>;
  headerLabel: string;
  getRowLabel: (row: TData) => string;
  onSelectAction: (action: DataTableRowAction, row: TData) => void;
  mode: DataTableRowActionsMode;
}): DataTableColumnDef<TData> {
  return {
    id: ACTIONS_COLUMN_ID,
    enableSorting: false,
    enableColumnFilter: false,
    enableHiding: false,
    header: () =>
      options.headerLabel === '' ? null : (
        <span className={styles.actionsHeaderLabel}>{options.headerLabel}</span>
      ),
    cell: ({ row }) => (
      <RowActionsCell
        row={row.original}
        actions={options.actions}
        getRowLabel={options.getRowLabel}
        onSelectAction={options.onSelectAction}
        mode={options.mode}
      />
    ),
  };
}

/**
 * Merges internally derived state slices with consumer-controlled ones.
 * Entries with an `undefined` value are dropped so their table-internal atoms
 * stay the uncontrolled owners (an explicit `undefined` would otherwise reset
 * the slice to `initialState` on every commit). Consumer values win, except
 * for `reservedKeys`, whose internally derived value is Root-owned and cannot
 * be overridden.
 */
function mergeStateOptions(
  internal: Partial<DataTableState>,
  consumer: Partial<DataTableState> | undefined,
  reservedKeys: ReadonlyArray<Extract<keyof DataTableState, string>> = [],
): Partial<DataTableState> {
  const merged: Record<string, unknown> = { ...internal };
  const reserved = new Set<string>(reservedKeys);
  const consumerRecord = consumer as Record<string, unknown> | undefined;
  if (consumerRecord) {
    Object.keys(consumerRecord).forEach((key) => {
      if (reserved.has(key) || consumerRecord[key] === undefined) {
        return;
      }
      merged[key] = consumerRecord[key];
    });
  }
  return merged as Partial<DataTableState>;
}

/**
 * Drops keys whose value is `undefined`. The table merges options with a
 * shallow spread, so an explicitly-undefined `onXChange` would override the
 * feature-installed default (`makeStateUpdater`, which writes the table's
 * internal atoms) and break the uncontrolled backing. Omitting the key keeps
 * that default; a consumer-provided handler still wins.
 *
 * Caveat: keys are omitted rather than written as `undefined`, so a handler
 * that disappears between renders (defined → undefined) leaves the previous
 * merge's value in place — the shallow merge retains earlier keys. Toggling
 * handlers mid-lifetime is therefore not supported; keep each handler prop
 * consistently defined or consistently absent.
 */
function stripUndefinedKeys<T extends Record<string, unknown>>(options: T): T {
  const defined: Record<string, unknown> = {};
  Object.keys(options).forEach((key) => {
    if (options[key] !== undefined) {
      defined[key] = options[key];
    }
  });
  return defined as T;
}

type DataTableRootShellProps<TData extends RowData> = DataTableRootProps<TData> & {
  persistedLayoutSeed: PersistedDataTableLayout | null;
};

const DataTableRootShell = <TData extends RowData>({
  data,
  columns,
  getRowId,
  enableSorting = true,
  enableMultiSort = false,
  enableRowSelection = false,
  enableSelectAllPageRows = true,
  rowActions,
  onRowAction,
  rowActionsMode = 'menu',
  actionsColumnLabel = '',
  getRowLabel: getRowLabelProp,
  manualSorting = true,
  manualPagination = true,
  manualFiltering = true,
  rowCount: rowCountProp,
  globalFilterFn,
  searchColumnIds,
  state: stateProp,
  initialState: initialStateProp,
  onSortingChange,
  onPaginationChange,
  onRowSelectionChange,
  onColumnVisibilityChange,
  onColumnOrderChange,
  persistenceKey,
  persistedLayoutSeed,
  primaryColumnId: primaryColumnIdProp,
  children,
}: DataTableRootShellProps<TData>) => {
  const { t } = useTranslation();
  const density = useTableUi((s) => s.density);
  const peekOpen = useTableUi((s) => s.peekRowId !== null);
  const uiStore = useTableUiStore();
  const [layout, setLayout] = useState<PersistedDataTableLayout | null>(
    () => persistedLayoutSeed,
  );

  const resolvedRowActions = rowActions ?? [];
  const enableRowActions = resolvedRowActions.length > 0;
  const primaryColumnId = resolvePrimaryColumnId(columns, primaryColumnIdProp);
  const resolvedGetRowId = getRowId ?? defaultGetRowId<TData>;
  const defaultColumnOrder = buildDefaultColumnOrder(
    resolveDataColumnIds(columns),
    primaryColumnId,
    enableRowSelection,
    enableRowActions,
  );

  useLayoutEffect(() => {
    if (!persistenceKey || !layout) {
      return;
    }
    writePersistedLayout(persistenceKey, layout);
  }, [persistenceKey, layout]);

  useEffect(() => {
    if (!persistenceKey) {
      return;
    }
    return uiStore.subscribe((state, prev) => {
      if (state.density === prev.density) {
        return;
      }
      setLayout((current) => {
        if (!current || current.density === state.density) {
          return current;
        }
        return { ...current, density: state.density };
      });
    });
  }, [persistenceKey, uiStore]);

  function handleColumnVisibilityChange(updater: Updater<ColumnVisibilityState>): void {
    if (persistenceKey) {
      setLayout((current) => {
        if (!current) {
          return current;
        }
        return {
          ...current,
          columnVisibility: functionalUpdate(updater, current.columnVisibility),
        };
      });
    }
    onColumnVisibilityChange?.(updater);
  }

  function handleColumnOrderChange(updater: Updater<ColumnOrderState>): void {
    if (persistenceKey) {
      setLayout((current) => {
        if (!current) {
          return current;
        }
        return {
          ...current,
          columnOrder: functionalUpdate(updater, current.columnOrder),
        };
      });
    }
    onColumnOrderChange?.(updater);
  }

  function resolveRowLabel(row: TData): string {
    if (getRowLabelProp) {
      return getRowLabelProp(row);
    }
    if (primaryColumnId) {
      return getCellDisplayValue((row as Record<string, unknown>)[primaryColumnId]);
    }
    return resolvedGetRowId(row, 0);
  }

  const tableConfig: DataTableTableConfig<TData> = {
    primaryColumnId,
    enableRowSelection,
    columns,
    getRowLabel: resolveRowLabel,
  };

  const actionsColumn = enableRowActions
    ? buildActionsColumn<TData>({
        actions: resolvedRowActions,
        headerLabel: actionsColumnLabel,
        getRowLabel: resolveRowLabel,
        mode: rowActionsMode,
        onSelectAction: (action, row) => {
          onRowAction?.({ action, row });
        },
      })
    : null;

  let tableColumns: Array<DataTableColumnDef<TData>> = columns;
  if (enableRowSelection) {
    tableColumns = [
      buildSelectColumn<TData>({
        selectAllLabel: t('data_table.select_all_page', 'Select all rows on this page'),
        selectRowLabel: t('data_table.select_row', 'Select row'),
        uiStore,
        enableSelectAllPageRows,
      }),
      ...tableColumns,
    ];
  }
  if (actionsColumn) {
    tableColumns = [...tableColumns, actionsColumn];
  }

  const startPinned: Array<string> = [];
  if (enableRowSelection) {
    startPinned.push(SELECT_COLUMN_ID);
  }
  if (primaryColumnId) {
    startPinned.push(primaryColumnId);
  }
  const columnPinning: ColumnPinningState = {
    start: startPinned,
    end: enableRowActions ? [ACTIONS_COLUMN_ID] : [],
  };

  const resolvedRowCount = manualFiltering ? rowCountProp ?? data.length : undefined;

  // Publish the manual-mode count into the UI store (render-time adjust
  // guard, same derived-state pattern as the server table state hook: the
  // write only happens when the value actually changed, so it converges
  // without extra renders). Root re-renders on every prop change, which
  // keeps the store tracking the latest count. Parts subscribe to this
  // slice because the React Compiler memoizes the AppTable element (and
  // prop-less children), freezing the context table's options wrapper at
  // mount time for anything reading `table.options` at render.
  if (uiStore.getState().resolvedRowCount !== resolvedRowCount) {
    uiStore.getState().setResolvedRowCount(resolvedRowCount);
  }

  // Constant root selector: Root renders no table state of its own, and a
  // never-changing selection keeps it from re-rendering on every table state
  // change (selection, sort, filter) — which would churn the AppTable context
  // value and re-render every `useDataTableContext` consumer. Controlled state
  // is still published on every Root commit (parent/density/peek renders cover
  // all prop-change paths). Pinning stays derived in the controlled `state`
  // merge below; layout pinning is Root-owned — parts must not call pinning
  // APIs (see the `state` prop JSDoc).
  const table = useDataTable<TData, null>(
    stripUndefinedKeys({
      data,
      columns: tableColumns,
      getRowId: resolvedGetRowId,
      enableSorting,
      enableMultiSort,
      enableRowSelection,
      manualSorting,
      manualPagination,
      manualFiltering,
      rowCount: resolvedRowCount,
      globalFilterFn: manualFiltering ? undefined : globalFilterFn ?? 'includesString',
      getColumnCanGlobalFilter: (column) => {
        if (column.id === SELECT_COLUMN_ID || column.id === ACTIONS_COLUMN_ID) {
          return false;
        }
        if (searchColumnIds && searchColumnIds.length > 0) {
          return searchColumnIds.includes(column.id);
        }
        return true;
      },
      state: mergeStateOptions(
        layout
          ? {
              columnPinning,
              columnVisibility: layout.columnVisibility,
              columnOrder: layout.columnOrder,
            }
          : { columnPinning },
        stateProp,
        layout
          ? ['columnPinning', 'columnVisibility', 'columnOrder']
          : ['columnPinning'],
      ),
      initialState: mergeStateOptions({ columnOrder: defaultColumnOrder }, initialStateProp),
      onSortingChange,
      onPaginationChange,
      onRowSelectionChange,
      onColumnVisibilityChange: persistenceKey
        ? handleColumnVisibilityChange
        : onColumnVisibilityChange,
      onColumnOrderChange: persistenceKey ? handleColumnOrderChange : onColumnOrderChange,
    }),
    () => null,
  );

  const { mainChildren, peekChildren } = partitionPeekChildren(children);

  return (
    <div
      className={clsx(
        styles.shell,
        density === 'compact' && styles.densityCompact,
        peekOpen && styles.shellWithPeek,
      )}
      data-density={density}
    >
      <TableConfigProvider value={tableConfig}>
        <table.AppTable>
          <div className={styles.tableMain}>{mainChildren}</div>
          {peekChildren}
        </table.AppTable>
      </TableConfigProvider>
    </div>
  );
};

/**
 * Composition root of the compound DataTable: builds the table instance via
 * the pre-bound `useDataTable` hook, injects the built-in select/actions
 * columns, and renders the shell around whatever parts the consumer composes
 * as children. The table UI store (density, peek, editing, scroll edges) is
 * scoped per instance by the provider below.
 */
export const DataTableRoot = <TData extends RowData>(props: DataTableRootProps<TData>) => {
  const [persistedLayoutSeed] = useState(() => loadLayoutSeed(props));
  return (
    <TableUiProvider initialDensity={persistedLayoutSeed?.density}>
      <DataTableRootShell<TData> {...props} persistedLayoutSeed={persistedLayoutSeed} />
    </TableUiProvider>
  );
};
