/*
 * SPDX-FileCopyrightText: 2025 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import React, {
  ComponentType,
  ReactElement,
  ReactEventHandler,
  useId,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';

import { Checkbox, type CheckboxProps } from '../inputs/Checkbox';
import { type ColumnHeaders, columnKey } from './column-key';
import styles from './hoverable-row-factory.module.css';
import { rowCheckboxName } from './row-checkbox-name';
import { clickableRowProps } from './row-keyboard';

export type TRow = {
  id: string;
  /** Accessible name of the row's selection checkbox; defaults to the first cell's text. */
  label?: string;
  columns: Array<string | ReactElement>;
  highlight?: boolean;
  clickable?: boolean;
  onClick?: ReactEventHandler;
  index?: number;
};

export interface HoverableRowProps {
  index: number;
  row: TRow;
  onChange: (id: string) => void;
  selected: boolean;
  selectionMode: boolean;
  multiSelect: boolean;
  showCheckbox: boolean;
  /** Headers of the table: their ids identify the cells of the row */
  headers?: ColumnHeaders;
  showCheckboxOnHover?: boolean;
  hoverDelay?: number;
  renderIndex?: (index: number) => React.ReactNode;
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

const HoverableRowFactory = ({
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
}: HoverableRowProps): React.JSX.Element => {
  const [t] = useTranslation();
  const firstCellId = useId();
  const trRef = useRef<HTMLTableRowElement>(null);
  const ckbRef = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<boolean>(false);
  const [hoverTimer, setHoverTimer] = useState<ReturnType<typeof setTimeout> | null>(null);
  const showCkb = !showCheckboxOnHover || selected || selectionMode || hovered;
  const clickableRow = (!showCheckbox && row.clickable === undefined) || row.clickable;

  const _onChange = (): void => {
    if (!clickableRow) {
      onChange(row.id);
    }
  };

  const onClick: ReactEventHandler = (e) => {
    if (
      showCheckbox &&
      ckbRef.current &&
      e.target !== ckbRef.current &&
      !ckbRef.current.contains(e.target as Node | null) &&
      row.onClick
    ) {
      row.onClick(e);
    }
    if (clickableRow) {
      onChange(row.id);
    }
  };

  const displayCheckbox = () => {
    if (hoverDelay > 0) {
      const timer = setTimeout(() => setHovered(true), hoverDelay);
      setHoverTimer(timer);
    } else {
      setHovered(true);
    }
  };

  const hideCheckbox = () => {
    if (hoverTimer !== null) {
      clearTimeout(hoverTimer);
      setHoverTimer(null);
    }
    setHovered(false);
  };

  const hoverHandlersEnabled = showCheckboxOnHover && showCheckbox;

  const hideOnBlur = (event: React.FocusEvent<HTMLTableRowElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      hideCheckbox();
    }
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

  return (
    <tr
      ref={trRef}
      onClick={onClick}
      {...(clickableRow ? clickableRowProps(selected, onClick) : {})}
      onMouseEnter={hoverHandlersEnabled ? displayCheckbox : undefined}
      onMouseLeave={hoverHandlersEnabled ? hideCheckbox : undefined}
      onFocus={hoverHandlersEnabled ? () => setHovered(true) : undefined}
      onBlur={hoverHandlersEnabled ? hideOnBlur : undefined}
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
          <span
            ref={ckbRef}
            className={showCkb || displayBlockCheckbox ? undefined : styles.revealOnFocus}
          >
            <CheckboxComponentToRender
              checked={selected}
              onChange={_onChange}
              {...rowCheckboxName(row, firstCellId, t('label.select_row', 'Select row'))}
            />
          </span>
        )}
        {!(showCheckbox && (showCkb || displayBlockCheckbox)) && (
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

export default HoverableRowFactory;
