/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

type NamedRow = {
  readonly label?: string;
  readonly columns: ReadonlyArray<unknown>;
};

type RowCheckboxName = { 'aria-label': string } | { 'aria-labelledby': string };

/**
 * Accessible name of a row's selection checkbox: the row `label` when given, otherwise the
 * row's first cell (referenced by `firstCellId`), otherwise `fallback` for a row without cells.
 */
export function rowCheckboxName(
  row: NamedRow,
  firstCellId: string,
  fallback: string,
): RowCheckboxName {
  if (row.label) {
    return { 'aria-label': row.label };
  }
  return row.columns.length > 0 ? { 'aria-labelledby': firstCellId } : { 'aria-label': fallback };
}
