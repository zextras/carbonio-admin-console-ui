/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import '../../../../web-components/ds-icon';

import clsx from 'clsx';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

import { Tooltip } from '../../Tooltip';
import styles from '../data-table.module.css';
import { useTableUi, useTableUiStore } from '../table-ui-store';
import type { DataTableRowAction } from '../types';

export type DataTableRowActionsMode = 'menu' | 'direct';

type MenuPosition = {
  top: number;
  right: number;
};

type DataTableDirectRowActionProps = {
  rowLabel: string;
  action: DataTableRowAction;
  onSelect: (action: DataTableRowAction) => void;
};

function withDisabledTooltip(action: DataTableRowAction, node: ReactElement): ReactElement {
  if (!action.disabled || !action.disabledTooltip) {
    return node;
  }
  return (
    <Tooltip label={action.disabledTooltip} placement="left">
      <span className={styles.rowActionTooltipTarget}>{node}</span>
    </Tooltip>
  );
}

/** Sticky-column affordance that fires the single action immediately (no menu). */
export const DataTableDirectRowAction = ({
  rowLabel,
  action,
  onSelect,
}: DataTableDirectRowActionProps) => {
  const ariaLabel = `${action.label} for ${rowLabel}`;
  return (
    <div className={styles.rowActions}>
      {withDisabledTooltip(
        action,
        <button
          type="button"
          className={styles.kebabButton}
          aria-label={ariaLabel}
          disabled={action.disabled}
          onClick={(event) => {
            event.stopPropagation();
            if (action.disabled) {
              return;
            }
            onSelect(action);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') {
              event.stopPropagation();
            }
          }}
        >
          <ds-icon icon="ArrowForwardOutline" size="small" aria-hidden="true" />
        </button>,
      )}
    </div>
  );
};

type DataTableRowActionsProps = {
  rowLabel: string;
  actions: Array<DataTableRowAction>;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelect: (action: DataTableRowAction) => void;
  mode?: DataTableRowActionsMode;
};

function getMenuPosition(button: HTMLButtonElement): MenuPosition {
  const rect = button.getBoundingClientRect();
  return {
    top: rect.bottom + 4,
    right: globalThis.innerWidth - rect.right,
  };
}

export const DataTableRowActions = ({
  rowLabel,
  actions,
  open,
  onToggle,
  onClose,
  onSelect,
  mode = 'menu',
}: DataTableRowActionsProps) => {
  const directAction = mode === 'direct' ? actions[0] : undefined;
  if (directAction) {
    return (
      <DataTableDirectRowAction rowLabel={rowLabel} action={directAction} onSelect={onSelect} />
    );
  }

  return (
    <DataTableRowActionsMenu
      rowLabel={rowLabel}
      actions={actions}
      open={open}
      onToggle={onToggle}
      onClose={onClose}
      onSelect={onSelect}
    />
  );
};

type RowActionMenuItemProps = {
  action: DataTableRowAction;
  dangerDivider: boolean;
  onSelect: (action: DataTableRowAction) => void;
};

const RowActionMenuItem = ({ action, dangerDivider, onSelect }: RowActionMenuItemProps) => {
  const item = (
    <button
      type="button"
      role="menuitem"
      disabled={action.disabled}
      className={clsx(
        styles.rowActionItem,
        action.danger && styles.rowActionItemDanger,
        dangerDivider && styles.rowActionItemDangerLast,
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (action.disabled) {
          return;
        }
        onSelect(action);
      }}
    >
      {action.danger && (
        <ds-icon
          className={styles.rowActionItemIcon}
          icon="Trash2Outline"
          size="small"
          color="currentColor"
          aria-hidden="true"
        />
      )}
      <span>{action.label}</span>
    </button>
  );

  return withDisabledTooltip(action, item);
};

type DataTableRowActionsMenuProps = {
  rowLabel: string;
  actions: Array<DataTableRowAction>;
  open: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelect: (action: DataTableRowAction) => void;
};

const DataTableRowActionsMenu = ({
  rowLabel,
  actions,
  open,
  onToggle,
  onClose,
  onSelect,
}: DataTableRowActionsMenuProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [menuPosition, setMenuPosition] = useState<MenuPosition | null>(null);
  const uiStore = useTableUiStore();
  const setRowMenuOpen = useTableUi((s) => s.setRowMenuOpen);
  const { t } = useTranslation();
  const actionsLabel = t('data_table.row_actions', 'Actions for {{rowLabel}}', { rowLabel });
  const lastDangerIndex = actions.reduce(
    (last, action, index) => (action.danger ? index : last),
    -1,
  );
  const resolvedPosition = open ? menuPosition : null;

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    function updatePosition(): void {
      if (!buttonRef.current) {
        return;
      }
      setMenuPosition(getMenuPosition(buttonRef.current));
    }

    // Refresh after open in case layout shifted; listeners keep the portal aligned.
    const frameId = globalThis.requestAnimationFrame(updatePosition);
    globalThis.addEventListener('resize', updatePosition);
    document.addEventListener('scroll', updatePosition, true);
    return () => {
      globalThis.cancelAnimationFrame(frameId);
      globalThis.removeEventListener('resize', updatePosition);
      document.removeEventListener('scroll', updatePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    setRowMenuOpen(true);
    return () => {
      setRowMenuOpen(false);
    };
  }, [open, setRowMenuOpen]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function handlePointerDown(event: MouseEvent): void {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }
      onClose();
    }
    function handleKeyDown(event: KeyboardEvent): void {
      // A document-level modal (confirm dialog) owns Escape while open;
      // read the flag at event time so late opens/closes are honored.
      if (uiStore.getState().modalOpen) {
        return;
      }
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, uiStore]);

  return (
    <div ref={rootRef} className={clsx(styles.rowActions, open && styles.tdActionsMenuOpen)}>
      <button
        ref={buttonRef}
        type="button"
        className={clsx(styles.kebabButton, open && styles.kebabButtonOpen)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={actionsLabel}
        onClick={(event) => {
          event.stopPropagation();
          if (!open && buttonRef.current) {
            setMenuPosition(getMenuPosition(buttonRef.current));
          }
          onToggle();
        }}
        onKeyDown={(event) => {
          // Escape must reach the document-level closer; other keys stay
          // isolated from the row's Enter/Space activation handler.
          if (event.key === 'Escape') {
            return;
          }
          event.stopPropagation();
        }}
      >
        <ds-icon icon="MoreVertical" size="small" aria-hidden="true" />
      </button>
      {resolvedPosition &&
        createPortal(
          <div
            ref={menuRef}
            className={styles.rowActionsMenu}
            role="menu"
            aria-label={actionsLabel}
            style={{ top: resolvedPosition.top, right: resolvedPosition.right }}
          >
            {actions.map((action, index) => (
              <RowActionMenuItem
                key={action.id}
                action={action}
                dangerDivider={
                  action.danger === true &&
                  index === lastDangerIndex &&
                  index === actions.length - 1
                }
                onSelect={onSelect}
              />
            ))}
          </div>,
          document.body,
        )}
    </div>
  );
};
