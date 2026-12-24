/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import { useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { rowCheckboxName } from '../custom/row-checkbox-name';
import { clickableRowProps } from '../custom/row-keyboard';
import { Checkbox } from '../inputs/Checkbox';
import { TRow } from './Table';
import styles from './Table.module.css';

export type TRowProps = {
  index: number;
  row: TRow;
  onChange: (id: string) => void;
  selected: boolean;
  selectionMode: boolean;
  multiSelect: boolean;
  showCheckbox: boolean;
};

export const DefaultRowFactory = ({
  index,
  row,
  onChange,
  selected,
  selectionMode,
  multiSelect,
  showCheckbox,
}: TRowProps): React.JSX.Element => {
  const [t] = useTranslation();
  const ckbRef = useRef<HTMLInputElement>(null);
  const trRef = useRef<HTMLTableRowElement>(null);
  const clickableRow = (!showCheckbox && row.clickable === undefined) || row.clickable;

  const _onChange = (): void => {
    if (!clickableRow) {
      onChange(row.id);
    }
  };

  const onClick: React.ReactEventHandler = (e) => {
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

  const firstCellId = useId();

  const rowData = row.columns.map((column, i) => (
    <td key={i} id={i === 0 ? firstCellId : undefined}>
      {typeof column === 'string' ? <ds-text as="span">{column}</ds-text> : column}
    </td>
  ));

  const displayBlockCheckbox = selected || (selectionMode && multiSelect);

  const isClickable =
    row.clickable === true || (typeof row.clickable === 'undefined' && !showCheckbox);

  return (
    <tr
      ref={trRef}
      onClick={onClick}
      {...clickableRowProps(isClickable, selected, onClick)}
      className={clsx(
        styles.bodyRow,
        selected && styles.selected,
        row.highlight && styles.highlight,
        isClickable && styles.clickable,
      )}
    >
      <td>
        <div className="flex justify-center">
          {showCheckbox && (
            <Checkbox
              ref={ckbRef}
              className={clsx(styles.checkbox, displayBlockCheckbox && styles.show)}
              checked={selected}
              onChange={_onChange}
              {...rowCheckboxName(row, firstCellId, t('label.select_row', 'Select row'))}
            />
          )}
          {(!showCheckbox || !displayBlockCheckbox) && (
            <ds-text as="span" className={clsx(styles.text, showCheckbox && styles.hidden)}>
              {index}
            </ds-text>
          )}
        </div>
      </td>
      {rowData}
    </tr>
  );
};
