/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import {
  type ComponentType,
  type ReactElement,
  type ReactEventHandler,
  type ReactNode,
  useId,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { Checkbox, type CheckboxProps } from '../inputs/Checkbox';
import styles from './clickable-row-factory.module.css';
import { type ColumnHeaders, columnKey } from './column-key';
import { rowCheckboxName } from './row-checkbox-name';
import { clickableRowProps } from './row-keyboard';

export type ClickableRow = {
  id: string;
  /** Accessible name of the row's selection checkbox; defaults to the first cell's text. */
  label?: string;
  columns: Array<ReactElement | string>;
  highlight?: boolean;
  clickable?: boolean;
  onClick?: ReactEventHandler;
  index?: number;
};

export interface ClickableRowFactoryProps {
  index: number;
  row: ClickableRow;
  onChange: (id: string) => void;
  selected: boolean;
  selectionMode: boolean;
  multiSelect: boolean;
  showCheckbox: boolean;
  /** Headers of the table: their ids identify the cells of the row */
  headers?: ColumnHeaders;
  showCheckboxOnHover?: boolean;
  hoverDelay?: number;
  renderIndex?: (index: number) => ReactNode;
  CheckboxComponent?: ComponentType<CheckboxProps>;
  rowClassName?: string;
  cellClassName?: string | ((colIndex: number) => string);
}

function getTableRowClassNames(
  selected?: boolean,
  highlight?: boolean,
  showCheckbox?: boolean,
  clickable?: boolean,
  customClass?: string,
): string {
  return clsx(
    styles.tableRow,
    (selected === true || highlight === true) && styles.selected,
    (clickable === true || (clickable === undefined && showCheckbox === false)) && styles.clickable,
    customClass,
  );
}

function getTableCellClassName(
  defaultClassName: string,
  customClassName?: string | ((colIndex: number) => string),
  colIndex?: number,
) {
  if (typeof customClassName === 'function') {
    return customClassName(colIndex || 0);
  }
  if (typeof customClassName === 'string') {
    return `${defaultClassName} ${customClassName}`;
  }
  return defaultClassName;
}

function isFocusLeaving(event: React.FocusEvent<HTMLElement>): boolean {
  return !event.currentTarget.contains(event.relatedTarget);
}

export const ClickableRowFactory = ({
  index,
  row,
  onChange,
  selected,
  selectionMode,
  multiSelect,
  showCheckbox,
  headers,
  showCheckboxOnHover = true,
  hoverDelay = 0,
  renderIndex,
  CheckboxComponent,
  rowClassName,
  cellClassName,
}: ClickableRowFactoryProps) => {
  const ckbRef = useRef<HTMLSpanElement>(null);
  const [t] = useTranslation();
  const firstCellId = useId();
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showCkb, setShowCkb] = useState<boolean>(selected || selectionMode);
  const clickableRow = (!showCheckbox && row.clickable === undefined) || row.clickable;

  const _onChange = (): void => {
    if (!clickableRow) {
      onChange(row.id);
    }
  };

  const onClick: ReactEventHandler = (e) => {
    const clickedOnCheckbox =
      showCheckbox &&
      ckbRef.current &&
      (e.target === ckbRef.current || ckbRef.current.contains(e.target as Node | null));
    if (!clickedOnCheckbox && row.onClick) {
      row.onClick(e);
    }
    if (clickableRow) {
      onChange(row.id);
    }
  };

  const displayCheckbox = () => {
    if (hoverDelay > 0) {
      hoverTimerRef.current = setTimeout(() => setShowCkb(true), hoverDelay);
    } else {
      setShowCkb(true);
    }
  };

  const hideCheckbox = () => {
    if (hoverTimerRef.current !== null) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setShowCkb(false);
  };

  const rowData = row.columns.map((column, i) => (
    <td
      className={getTableCellClassName(styles.tableRowCell, cellClassName, i)}
      key={columnKey(headers, i)}
      id={i === 0 ? firstCellId : undefined}
    >
      {typeof column === 'string' ? <ds-text as="span">{column}</ds-text> : column}
    </td>
  ));

  const CheckboxComponentToRender = CheckboxComponent || Checkbox;
  const displayBlockCheckbox = !showCheckboxOnHover || selected || (multiSelect && selectionMode);

  const revealOnHover = showCheckboxOnHover && showCheckbox;
  const isCheckboxVisible = showCkb || displayBlockCheckbox;

  const hideOnBlur = (event: React.FocusEvent<HTMLTableRowElement>): void => {
    if (isFocusLeaving(event)) {
      hideCheckbox();
    }
  };

  return (
    <tr
      onClick={onClick}
      {...(clickableRow ? clickableRowProps(selected, onClick) : {})}
      onMouseEnter={revealOnHover ? displayCheckbox : undefined}
      onMouseLeave={revealOnHover ? hideCheckbox : undefined}
      onFocus={revealOnHover ? () => setShowCkb(true) : undefined}
      onBlur={revealOnHover ? hideOnBlur : undefined}
      className={getTableRowClassNames(
        selected,
        row.highlight,
        showCheckbox,
        row.clickable,
        rowClassName,
      )}
    >
      <td width="1.875rem" height="1.875rem" align="center">
        {showCheckbox && (
          <span ref={ckbRef} className={isCheckboxVisible ? undefined : styles.revealOnFocus}>
            <CheckboxComponentToRender
              checked={selected}
              onChange={_onChange}
              {...rowCheckboxName(row, firstCellId, t('label.select_row', 'Select row'))}
            />
          </span>
        )}
        {!(showCheckbox && isCheckboxVisible) && (
          <span>
            {typeof renderIndex === 'function' ? (
              renderIndex(index)
            ) : (
              <ds-text as="span" size="small" weight="light">
                {index}
              </ds-text>
            )}
          </span>
        )}
      </td>
      {rowData}
    </tr>
  );
};
