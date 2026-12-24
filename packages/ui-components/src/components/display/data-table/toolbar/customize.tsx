/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import '../../../../web-components/ds-icon';

import type { ColumnOrderState, ColumnVisibilityState, RowData } from '@tanstack/react-table';
import clsx from 'clsx';
import { type CSSProperties, type Ref, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import styles from '../data-table.module.css';
import { useDataTableContext } from '../data-table-contexts';
import {
  ACTIONS_COLUMN_ID,
  buildCustomizeColumnItems,
  buildDefaultColumnOrder,
  buildResetVisibility,
  type CustomizeColumnItem,
  isColumnVisible,
  isCustomizeDirty,
  moveColumnId,
  orderCustomizeItems,
  reorderColumnIds,
  SELECT_COLUMN_ID,
  setColumnVisible,
} from '../models/customize-model';
import type { DataTableState } from '../models/types';
import { useTableConfig } from '../table-config-context';
import { type DataTableDensity, useTableUi } from '../table-ui-store';
import { getCustomizePanelPosition, useAnchoredPanelPosition } from './panel-position';

/** How wide the view lets the table grow: within its layout's cap, or the full available width. */
export type DataTableWidth = 'standard' | 'full';

export type DataTableCustomizeProps = {
  /**
   * Optional notification for density changes; the UI store always receives
   * the write (the Root shell density class is store-driven).
   */
  onDensityChange?: (density: DataTableDensity) => void;
  /** Current width choice; only read when `onWidthChange` is set. Defaults to `standard`. */
  width?: DataTableWidth;
  /**
   * Opts the panel into a Width choice. The view owns the layout the table sits in, so it
   * stores the choice and applies it; without this handler the panel offers no width choice.
   */
  onWidthChange?: (width: DataTableWidth) => void;
  customizeLabel?: string;
  dialogLabel?: string;
  densityLabel?: string;
  comfortableLabel?: string;
  compactLabel?: string;
  widthLabel?: string;
  standardWidthLabel?: string;
  fullWidthLabel?: string;
  columnsSectionLabel?: string;
  columnsHint?: string;
  requiredColumnLabel?: string;
  resetLabel?: string;
};

/** The panel's Width section, present only when the view handles width changes. */
type CustomizeWidthChoice = {
  width: DataTableWidth;
  onWidthChange: (width: DataTableWidth) => void;
  widthLabel: string;
  standardWidthLabel: string;
  fullWidthLabel: string;
};

type SegmentedChoiceOption<TValue extends string> = { value: TValue; label: string };

type SegmentedChoiceProps<TValue extends string> = {
  label: string;
  options: ReadonlyArray<SegmentedChoiceOption<TValue>>;
  value: TValue;
  onChange: (value: TValue) => void;
};

/** A labelled radio group drawn as a segmented control (the Density and Width choices). */
const SegmentedChoice = <TValue extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedChoiceProps<TValue>) => {
  const inputName = useId();
  return (
    <>
      <div className={styles.customizeSectionLabel}>{label}</div>
      <div className={styles.densityGroup} role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <label
            key={option.value}
            className={clsx(
              styles.densityOption,
              value === option.value && styles.densityOptionActive,
            )}
          >
            <input
              type="radio"
              name={inputName}
              className={styles.densityOptionInput}
              checked={value === option.value}
              onChange={() => {
                onChange(option.value);
              }}
            />
            {option.label}
          </label>
        ))}
      </div>
    </>
  );
};

/** State slices the customize panel writes and renders from. */
const CUSTOMIZE_LAYOUT_SLICES = (state: DataTableState) =>
  [state.columnVisibility, state.columnOrder] as const;

type CustomizePanelProps = {
  ref?: Ref<HTMLDialogElement>;
  id: string;
  style?: CSSProperties;
  density: DataTableDensity;
  onDensityChange: (density: DataTableDensity) => void;
  widthChoice?: CustomizeWidthChoice;
  columnItems: Array<CustomizeColumnItem>;
  columnOrder: ColumnOrderState;
  onColumnOrderChange: (order: ColumnOrderState) => void;
  columnVisibility: ColumnVisibilityState;
  onColumnVisibilityChange: (visibility: ColumnVisibilityState) => void;
  primaryColumnId: string | undefined;
  showReset: boolean;
  onReset: () => void;
  dialogLabel: string;
  densityLabel: string;
  comfortableLabel: string;
  compactLabel: string;
  columnsSectionLabel: string;
  columnsHint: string;
  requiredColumnLabel: string;
  resetLabel: string;
};

/** Panel body carried from the legacy customize panel, including drag-reorder. */
const CustomizePanel = ({
  ref,
  id,
  style,
  density,
  onDensityChange,
  widthChoice,
  columnItems,
  columnOrder,
  onColumnOrderChange,
  columnVisibility,
  onColumnVisibilityChange,
  primaryColumnId,
  showReset,
  onReset,
  dialogLabel,
  densityLabel,
  comfortableLabel,
  compactLabel,
  columnsSectionLabel,
  columnsHint,
  requiredColumnLabel,
  resetLabel,
}: CustomizePanelProps) => {
  const { t } = useTranslation();
  const [dragId, setDragId] = useState<string | null>(null);
  const [dropId, setDropId] = useState<string | null>(null);
  const orderedItems = orderCustomizeItems(columnItems, columnOrder);

  return (
    <dialog
      id={id}
      ref={ref}
      open
      aria-label={dialogLabel}
      className={styles.customizePanel}
      style={style}
    >
      <SegmentedChoice
        label={densityLabel}
        options={[
          { value: 'comfortable', label: comfortableLabel },
          { value: 'compact', label: compactLabel },
        ]}
        value={density}
        onChange={onDensityChange}
      />
      {widthChoice && (
        <SegmentedChoice
          label={widthChoice.widthLabel}
          options={[
            { value: 'standard', label: widthChoice.standardWidthLabel },
            { value: 'full', label: widthChoice.fullWidthLabel },
          ]}
          value={widthChoice.width}
          onChange={widthChoice.onWidthChange}
        />
      )}

      <div className={styles.customizeColumnsHeader}>
        <div className={styles.customizeSectionLabel}>{columnsSectionLabel}</div>
        {showReset && (
          <button type="button" className={styles.customizeReset} onClick={onReset}>
            {resetLabel}
          </button>
        )}
      </div>
      <p className={styles.customizeHint}>{columnsHint}</p>
      <div className={styles.customizeColumnList} role="menu">
        {orderedItems.map((item, index) => {
          const visible = isColumnVisible(columnVisibility, item.id);
          const nextItem = orderedItems[index + 1];
          const afterRequired = Boolean(item.locked && nextItem && !nextItem.locked);
          return (
            <div
              key={item.id}
              className={clsx(
                styles.customizeColumnRow,
                dragId === item.id && styles.customizeColumnDragging,
                dropId === item.id && styles.customizeColumnDropTarget,
                item.locked && styles.customizeColumnLocked,
                afterRequired && styles.customizeColumnRowAfterRequired,
              )}
            >
              {dragId !== null && !item.locked && dragId !== item.id && (
                <button
                  type="button"
                  className={styles.customizeDropTarget}
                  tabIndex={-1}
                  aria-label={t('data_table.drop_column_here', 'Drop to reorder {{label}}', {
                    label: item.label,
                  })}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setDropId(item.id);
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    if (!dragId) {
                      setDropId(null);
                      return;
                    }
                    onColumnOrderChange(
                      reorderColumnIds(columnOrder, dragId, item.id, primaryColumnId),
                    );
                    setDragId(null);
                    setDropId(null);
                  }}
                />
              )}
              <button
                type="button"
                className={styles.customizeDragHandle}
                draggable={!item.locked}
                disabled={item.locked}
                aria-label={
                  item.locked
                    ? t('data_table.required_column_hint', 'Required column — fixed')
                    : t('data_table.drag_to_reorder', 'Drag to reorder')
                }
                onDragStart={(event) => {
                  if (item.locked) {
                    event.preventDefault();
                    return;
                  }
                  setDragId(item.id);
                  event.dataTransfer.effectAllowed = 'move';
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setDropId(null);
                }}
              >
                <ds-icon icon="DragHandle" size="small" color="secondary" aria-hidden="true" />
              </button>
              <div
                role="menuitemcheckbox"
                aria-checked={visible}
                aria-disabled={item.locked || undefined}
                tabIndex={item.locked ? -1 : 0}
                className={styles.customizeVisibilityToggle}
                onClick={() => {
                  if (item.locked) {
                    return;
                  }
                  onColumnVisibilityChange(
                    setColumnVisible(columnVisibility, item.id, !visible, item.locked),
                  );
                }}
                onKeyDown={(event) => {
                  if (item.locked) {
                    return;
                  }
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onColumnVisibilityChange(
                      setColumnVisible(columnVisibility, item.id, !visible, item.locked),
                    );
                  }
                }}
              >
                <input
                  type="checkbox"
                  className={clsx(styles.tableCheckbox, styles.tableCheckboxVisual)}
                  checked={visible}
                  disabled={item.locked}
                  tabIndex={-1}
                  aria-hidden="true"
                  readOnly
                />
                <span className={styles.customizeColumnLabel}>{item.label}</span>
              </div>
              {item.locked ? (
                <span className={styles.requiredBadge}>{requiredColumnLabel}</span>
              ) : (
                <span className={styles.customizeMoveButtons}>
                  <button
                    type="button"
                    className={styles.customizeMoveButton}
                    aria-label={t('data_table.move_column_down', 'Move {{label}} down', {
                      label: item.label,
                    })}
                    onClick={() => {
                      onColumnOrderChange(
                        moveColumnId(columnOrder, item.id, 'down', primaryColumnId),
                      );
                    }}
                  >
                    <span
                      className={clsx(styles.customizeMoveIcon, styles.customizeMoveIconDown)}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    className={styles.customizeMoveButton}
                    aria-label={t('data_table.move_column_up', 'Move {{label}} up', {
                      label: item.label,
                    })}
                    onClick={() => {
                      onColumnOrderChange(
                        moveColumnId(columnOrder, item.id, 'up', primaryColumnId),
                      );
                    }}
                  >
                    <span
                      className={clsx(styles.customizeMoveIcon, styles.customizeMoveIconUp)}
                      aria-hidden="true"
                    />
                  </button>
                </span>
              )}
            </div>
          );
        })}
      </div>
    </dialog>
  );
};

/**
 * The toolbar customize trigger + panel. Density writes go to the UI store
 * (plus the optional `onDensityChange` notification); column visibility and
 * order write through the table instance, and the column list is derived
 * from the config published by `DataTableRoot`. The open state lives in the
 * UI store `openPanel` slice (mutual exclusion with filters is implicit),
 * the panel id comes from `useId` (instance-scoped, fix #11) and outside
 * clicks close via element refs.
 */
export const DataTableCustomize = <TData extends RowData = RowData>({
  onDensityChange,
  width = 'standard',
  onWidthChange,
  customizeLabel,
  dialogLabel,
  densityLabel,
  comfortableLabel,
  compactLabel,
  widthLabel,
  standardWidthLabel,
  fullWidthLabel,
  columnsSectionLabel,
  columnsHint,
  requiredColumnLabel,
  resetLabel,
}: DataTableCustomizeProps) => {
  const { t } = useTranslation();
  const table = useDataTableContext<TData>();
  const config = useTableConfig<TData>();
  const open = useTableUi((s) => s.openPanel) === 'customize';
  const setOpenPanel = useTableUi((s) => s.setOpenPanel);
  const density = useTableUi((s) => s.density);
  const setDensity = useTableUi((s) => s.setDensity);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const panelId = useId();
  const { position: panelPosition, capturePosition } = useAnchoredPanelPosition(
    open,
    triggerRef,
    getCustomizePanelPosition,
  );

  const primaryColumnId = config?.primaryColumnId;
  const columnItems = buildCustomizeColumnItems(config?.columns ?? [], primaryColumnId);
  const customizeColumnIds = columnItems.map((item) => item.id);

  const labels = {
    customizeLabel: customizeLabel ?? t('data_table.customize', 'Customize'),
    dialogLabel: dialogLabel ?? t('data_table.customize_dialog', 'Customize table'),
    densityLabel: densityLabel ?? t('data_table.density', 'Density'),
    comfortableLabel: comfortableLabel ?? t('data_table.comfortable', 'Comfortable'),
    compactLabel: compactLabel ?? t('data_table.compact', 'Compact'),
    widthLabel: widthLabel ?? t('data_table.width', 'Width'),
    standardWidthLabel: standardWidthLabel ?? t('data_table.width_standard', 'Standard'),
    fullWidthLabel: fullWidthLabel ?? t('data_table.width_full', 'Full width'),
    columnsSectionLabel: columnsSectionLabel ?? t('data_table.columns', 'Columns'),
    columnsHint:
      columnsHint ?? t('data_table.columns_hint', 'Drag to reorder · toggle to show/hide'),
    requiredColumnLabel: requiredColumnLabel ?? t('data_table.required_column', 'required'),
    resetLabel: resetLabel ?? t('data_table.reset_columns', 'Reset'),
  };

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function handleDocumentMouseDown(event: MouseEvent): void {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) {
        return;
      }
      setOpenPanel(null);
    }
    document.addEventListener('mousedown', handleDocumentMouseDown);
    return () => {
      document.removeEventListener('mousedown', handleDocumentMouseDown);
    };
  }, [open, setOpenPanel]);

  function handleDensityChange(next: DataTableDensity): void {
    setDensity(next);
    onDensityChange?.(next);
  }

  return (
    <>
      <button
        type="button"
        ref={triggerRef}
        className={clsx(styles.customizeTrigger, open && styles.customizeTriggerActive)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-controls={panelId}
        onClick={() => {
          if (open) {
            setOpenPanel(null);
          } else {
            capturePosition();
            setOpenPanel('customize');
          }
        }}
      >
        <ds-icon icon="Settings" size="small"></ds-icon>
        <span>{labels.customizeLabel}</span>
      </button>
      {panelPosition && (
        <table.Subscribe selector={CUSTOMIZE_LAYOUT_SLICES}>
          {([columnVisibility, columnOrder]) => {
            // Internal ids cannot be reordered out of the order slice, so
            // their presence is a stable proxy for the enabled features.
            const defaultColumnOrder = buildDefaultColumnOrder(
              customizeColumnIds,
              primaryColumnId,
              columnOrder.includes(SELECT_COLUMN_ID),
              columnOrder.includes(ACTIONS_COLUMN_ID),
            );
            return createPortal(
              <CustomizePanel
                ref={panelRef}
                id={panelId}
                style={{
                  top: panelPosition.top,
                  left: panelPosition.left,
                  maxHeight: panelPosition.maxHeight,
                }}
                density={density}
                onDensityChange={handleDensityChange}
                widthChoice={
                  onWidthChange && {
                    width,
                    onWidthChange,
                    widthLabel: labels.widthLabel,
                    standardWidthLabel: labels.standardWidthLabel,
                    fullWidthLabel: labels.fullWidthLabel,
                  }
                }
                columnItems={columnItems}
                columnOrder={columnOrder}
                onColumnOrderChange={(next) => {
                  table.setColumnOrder(next);
                }}
                columnVisibility={columnVisibility}
                onColumnVisibilityChange={(next) => {
                  table.setColumnVisibility(next);
                }}
                primaryColumnId={primaryColumnId}
                showReset={isCustomizeDirty(
                  columnVisibility,
                  columnOrder,
                  defaultColumnOrder,
                  customizeColumnIds,
                )}
                onReset={() => {
                  table.setColumnVisibility(buildResetVisibility(customizeColumnIds));
                  table.setColumnOrder(defaultColumnOrder);
                }}
                dialogLabel={labels.dialogLabel}
                densityLabel={labels.densityLabel}
                comfortableLabel={labels.comfortableLabel}
                compactLabel={labels.compactLabel}
                columnsSectionLabel={labels.columnsSectionLabel}
                columnsHint={labels.columnsHint}
                requiredColumnLabel={labels.requiredColumnLabel}
                resetLabel={labels.resetLabel}
              />,
              document.body,
            );
          }}
        </table.Subscribe>
      )}
    </>
  );
};
