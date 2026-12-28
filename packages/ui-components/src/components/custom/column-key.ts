/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type ColumnHeaders = ReadonlyArray<{ readonly id: string }>;

/**
 * React key of a row's cell: the id of the header of its column. Cells without a header (e.g. in
 * a table without headers) fall back to their position, which is what identifies them.
 */
export function columnKey(headers: ColumnHeaders | undefined, columnIndex: number): string {
  return headers?.[columnIndex]?.id ?? `column-${columnIndex}`;
}
