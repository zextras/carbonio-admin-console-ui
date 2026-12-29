/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

type NamedRow = {
  readonly label?: string;
  readonly columns: ReadonlyArray<unknown>;
};

type RowCheckboxName = { 'aria-label': string; 'aria-labelledby'?: string };

/**
 * Accessible name of a row's selection checkbox: the row `label` when given, otherwise the
 * row's first cell (referenced by `firstCellId`). `fallback` names a row without cells, and one
 * whose first cell is blank: browsers use `aria-label` when `aria-labelledby` gives no text.
 */
export function rowCheckboxName(
  row: NamedRow,
  firstCellId: string,
  fallback: string,
): RowCheckboxName {
  if (row.label) {
    return { 'aria-label': row.label };
  }
  return {
    'aria-label': fallback,
    ...(row.columns.length > 0 ? { 'aria-labelledby': firstCellId } : {}),
  };
}
