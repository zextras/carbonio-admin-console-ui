/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { RowData, RowSelectionState } from '@tanstack/react-table';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useSnackbar } from '../../../../hooks/useSnackbar/useSnackbar';
import { Button } from '../../../basic/button/button';
import styles from '../data-table.module.css';
import { useDataTableContext } from '../data-table-contexts';
import type { DataTableBulkAction, DataTableBulkJobState } from '../models/types';
import { type DataTableUiStore, useTableUi, useTableUiStore } from '../table-ui-store';
import { DataTableConfirmDialog } from './confirm-dialog';
import { DataTableSelectAllMatching } from './select-all-matching';
import { useUndoShortcut } from './use-undo-shortcut';

export type DataTableBulkActionEvent = {
  action: DataTableBulkAction;
  /**
   * Ids of the selected rows. Meaningful ONLY while `selectAllMatching` is
   * false — when the user selected all matching rows this is `[]` on
   * purpose: server-side views must act on the `selectAllMatching` flag
   * plus `selectedCount` instead of an id list.
   */
  selectedRowIds: Array<string>;
  selectAllMatching: boolean;
  selectedCount: number;
};

/**
 * The undo a bulk action offers, shown in the app's snackbar with an Undo button. `success`
 * (default) hides on its own after a few seconds; `warning`, for a partly failed action, stays
 * until closed.
 */
export type DataTableBulkUndo = {
  message: string;
  onUndo: () => void;
  severity?: 'success' | 'warning';
};

export type DataTableBulkBarProps = {
  /** Bulk action buttons shown in the selection banner. */
  actions?: Array<DataTableBulkAction>;
  onBulkAction?: (
    event: DataTableBulkActionEvent,
  ) => void | Promise<{ undo?: DataTableBulkUndo } | undefined>;
  /** Server-mode total for banner counts while all matching rows are selected. */
  totalMatchingCount?: number;
  /** Offer "select all matching" when the whole page is selected. */
  enableSelectAllMatching?: boolean;
  /**
   * While a bulk job is running, executed actions keep the selection so the
   * job chrome (progress, retry-failed) keeps its context — mirrors the
   * legacy orchestrator contract.
   */
  bulkJob?: DataTableBulkJobState;
  /** Label after the selected count. i18n default: `selected` */
  selectionBannerLabel?: string;
  /** i18n default: `Clear all` */
  clearSelectionLabel?: string;
  /** Announced text for the selected page rows below the prompt. */
  pageSelectedLabel?: (pageCount: number) => string;
  /** i18n default: `Are you sure?` */
  bulkConfirmTitle?: string;
  /** i18n default: `Confirm` */
  bulkConfirmLabel?: string;
  /** i18n default: `Cancel` */
  bulkConfirmCancelLabel?: string;
};

function selectedRowIdsFromState(rowSelection: RowSelectionState): Array<string> {
  return Object.keys(rowSelection).filter((id) => rowSelection[id]);
}

/**
 * Reconcile a stale "select all matching" flag: the selection the flag
 * was derived from can be cleared underneath it (e.g. the owning view
 * resets the selection on a query-shape change), which would otherwise
 * leave the banner showing the full total with no selection behind it.
 * Reading fresh state keeps the write loop-safe — it only fires while
 * the mismatch actually exists, and once flipped the caller's guard
 * stops matching.
 */
function resetStaleSelectAllMatching(store: DataTableUiStore): void {
  if (store.getState().selectAllMatching) {
    store.getState().setSelectAllMatching(false);
  }
}

type BulkBannerProps = {
  countLabel: string;
  toolbarLabel: string;
  selectedLabel: string;
  clearLabel: string;
  actions: Array<DataTableBulkAction>;
  onClear: () => void;
  onAction: (action: DataTableBulkAction) => void;
};

/** Module-level selection banner (S6478): pure presentational toolbar. */
const BulkBanner = ({
  countLabel,
  toolbarLabel,
  selectedLabel,
  clearLabel,
  actions,
  onClear,
  onAction,
}: BulkBannerProps) => (
  <div role="toolbar" aria-label={toolbarLabel} className={styles.selectionBanner}>
    <span className={styles.selectionCount}>{countLabel}</span>
    <span className={styles.selectionText}>{selectedLabel}</span>
    {actions.length > 0 && <span className={styles.bulkDivider} aria-hidden="true" />}
    <div className={styles.bulkActions}>
      {actions.map((action) => (
        <Button
          key={action.id}
          type="outlined"
          color={action.danger ? 'error' : 'primary'}
          label={action.label}
          onClick={() => {
            onAction(action);
          }}
        />
      ))}
    </div>
    <span className={styles.clearButton}>
      <Button type="ghost" color="primary" label={clearLabel} onClick={onClear} />
    </span>
  </div>
);

/**
 * The bulk selection part: banner with the selected count and bulk action
 * buttons, the "select all N matching" prompt, plus the confirm dialog and
 * undo toast its actions trigger (part-local, no cross-part sharing).
 *
 * Compose inside `DataTableRoot`. Selection state arrives through
 * `table.Subscribe`; `selectAllMatching` and the undo toast live in the UI
 * store. The bar renders nothing while nothing is selected.
 */
export const DataTableBulkBar = <TData extends RowData>({
  actions,
  onBulkAction,
  totalMatchingCount,
  enableSelectAllMatching = false,
  bulkJob = null,
  selectionBannerLabel,
  clearSelectionLabel,
  pageSelectedLabel,
  bulkConfirmTitle,
  bulkConfirmLabel,
  bulkConfirmCancelLabel,
}: DataTableBulkBarProps) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const table = useDataTableContext<TData>();
  const uiStore = useTableUiStore();
  const selectAllMatching = useTableUi((s) => s.selectAllMatching);
  const manualRowCount = useTableUi((s) => s.resolvedRowCount);
  const undoToast = useTableUi((s) => s.undoToast);
  const createSnackbar = useSnackbar();
  const [pendingConfirm, setPendingConfirm] = useState<DataTableBulkAction | null>(null);
  const undoIdRef = useRef(0);
  const busyRef = useRef(false);

  const resolvedActions = actions ?? [];
  const labels = {
    selected: selectionBannerLabel ?? t('data_table.selection_banner_label', 'selected'),
    clear: clearSelectionLabel ?? t('data_table.clear_selection', 'Clear all'),
    confirmTitle: bulkConfirmTitle ?? t('data_table.bulk_confirm_title', 'Are you sure?'),
    confirm: bulkConfirmLabel ?? t('data_table.bulk_confirm', 'Confirm'),
    confirmCancel: bulkConfirmCancelLabel ?? t('data_table.bulk_confirm_cancel', 'Cancel'),
  };

  /**
   * Selection count that "select all matching" would act on. Manual-mode
   * count comes from the Root-published `resolvedRowCount` store slice
   * (compiler-safe: render-time `table.options` reads via the context table
   * are mount-time snapshots under the React Compiler); client mode counts
   * the filtered row model inside the Subscribe (the selector tuple already
   * includes `columnFilters`/`globalFilter` so filter changes re-run it).
   */
  function currentTotalMatching(): number {
    return totalMatchingCount ?? manualRowCount ?? table.getFilteredRowModel().rows.length;
  }

  function clearSelection(): void {
    table.resetRowSelection();
    uiStore.getState().setSelectAllMatching(false);
    uiStore.getState().announce(t('data_table.selection_cleared', 'Selection cleared'));
  }

  function confirmMessage(action: DataTableBulkAction): string {
    const rowSelection = table.atoms.rowSelection.get();
    const selectAll = uiStore.getState().selectAllMatching;
    const count = selectAll ? currentTotalMatching() : selectedRowIdsFromState(rowSelection).length;
    return t(
      'data_table.bulk_confirm_message',
      '{{action}} {{total}} items? This cannot be undone.',
      {
        action: action.label,
        total: count.toLocaleString(locale),
      },
    );
  }

  /**
   * Offer the undo of the last bulk action in the app's snackbar, with an Undo action and the
   * Cmd/Ctrl+Z shortcut. The offer ends when the snackbar goes away: it hides on its own, is
   * closed or replaced, or the undo runs.
   */
  function offerUndo(undo: DataTableBulkUndo): void {
    undoIdRef.current += 1;
    const id = undoIdRef.current;
    function endOffer(): void {
      if (uiStore.getState().undoToast?.id === id) {
        uiStore.getState().setUndoToast(null);
      }
    }
    const closeSnackbar = createSnackbar({
      severity: undo.severity ?? 'success',
      label: undo.message,
      action: { label: t('data_table.undo', 'Undo'), onClick: runUndo },
      onClose: endOffer,
    });
    function runUndo(): void {
      undo.onUndo();
      endOffer();
      closeSnackbar();
      uiStore.getState().announce(t('data_table.undone', 'Undone'));
    }
    uiStore.getState().setUndoToast({ id, message: undo.message, onUndo: runUndo });
  }

  useUndoShortcut(undoToast?.onUndo, () => uiStore.getState().modalOpen);

  async function executeBulkAction(action: DataTableBulkAction): Promise<void> {
    busyRef.current = true;
    try {
      const selectAll = uiStore.getState().selectAllMatching;
      const selectedRowIds = selectAll
        ? []
        : selectedRowIdsFromState(table.atoms.rowSelection.get());
      const result = await onBulkAction?.({
        action,
        selectedRowIds,
        selectAllMatching: selectAll,
        selectedCount: selectAll ? currentTotalMatching() : selectedRowIds.length,
      });
      if (result?.undo) {
        offerUndo(result.undo);
      }
      if (!bulkJob) {
        clearSelection();
      }
    } catch (error) {
      // A rejecting consumer handler must not surface as an unhandled
      // rejection: log it, tell the user, and keep the selection so the
      // action can be retried.
      console.error(error);
      uiStore
        .getState()
        .announce(t('data_table.bulk_action_failed', 'The action failed. Please try again.'));
    } finally {
      busyRef.current = false;
    }
  }

  function handleBulkAction(action: DataTableBulkAction): void {
    if (busyRef.current) {
      return;
    }
    if (action.danger || action.requireConfirm) {
      setPendingConfirm(action);
      return;
    }
    void executeBulkAction(action);
  }

  return (
    <>
      <table.Subscribe
        selector={(state) =>
          [
            state.rowSelection,
            state.pagination,
            state.sorting,
            state.columnFilters,
            state.globalFilter,
          ] as const
        }
      >
        {([rowSelection]) => {
          const selectedIds = selectedRowIdsFromState(rowSelection);
          // A select-all-matching flag with no ids left in state means the
          // selection was cleared underneath it (e.g. the view reset it on
          // a query-shape change): treat the banner as cleared and drop
          // the flag so the store agrees with the rendered state.
          if (selectAllMatching && selectedIds.length === 0) {
            resetStaleSelectAllMatching(uiStore);
            return null;
          }
          const bannerCount = selectAllMatching ? currentTotalMatching() : selectedIds.length;
          // Internally derived: with nothing selected there is no prompt
          // either (the prompt requires every page row selected).
          if (bannerCount === 0) {
            return null;
          }
          const pageRows = table.getRowModel().rows;
          const totalMatching = currentTotalMatching();
          const showPrompt =
            enableSelectAllMatching &&
            !selectAllMatching &&
            pageRows.length > 0 &&
            table.getIsAllPageRowsSelected() &&
            totalMatching > pageRows.length;
          return (
            <>
              <BulkBanner
                countLabel={bannerCount.toLocaleString(locale)}
                toolbarLabel={t(
                  'data_table.bulk_actions_toolbar',
                  'Bulk actions, {{total}} selected',
                  {
                    total: bannerCount.toLocaleString(locale),
                  },
                )}
                selectedLabel={labels.selected}
                clearLabel={labels.clear}
                actions={resolvedActions}
                onClear={clearSelection}
                onAction={handleBulkAction}
              />
              {showPrompt && (
                <DataTableSelectAllMatching
                  count={totalMatching}
                  pageCount={pageRows.length}
                  pageSelectedLabel={pageSelectedLabel}
                  onSelectAllMatching={() => {
                    uiStore.getState().setSelectAllMatching(true);
                  }}
                />
              )}
            </>
          );
        }}
      </table.Subscribe>
      {pendingConfirm && (
        <DataTableConfirmDialog
          title={labels.confirmTitle}
          message={confirmMessage(pendingConfirm)}
          confirmLabel={labels.confirm}
          cancelLabel={labels.confirmCancel}
          onCancel={() => {
            setPendingConfirm(null);
          }}
          onConfirm={() => {
            const action = pendingConfirm;
            setPendingConfirm(null);
            void executeBulkAction(action);
          }}
        />
      )}
    </>
  );
};
