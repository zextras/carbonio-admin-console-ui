/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { PaginationState, SortingState } from '@tanstack/react-table';

import type { ServerVolumeSummaryItem } from '../../services/server-volume-summary-service';

export const NAME_SORT: SortingState = [{ id: 'name', desc: false }];

export function clampPageIndex(pagination: PaginationState, rowCount: number): PaginationState {
  const maxPageIndex = Math.max(0, Math.ceil(rowCount / pagination.pageSize) - 1);
  return pagination.pageIndex > maxPageIndex
    ? { ...pagination, pageIndex: maxPageIndex }
    : pagination;
}

export function sortServersByName(
  servers: Array<ServerVolumeSummaryItem>,
  sorting: SortingState,
): Array<ServerVolumeSummaryItem> {
  const entry = sorting.find((item) => item.id === 'name') ?? NAME_SORT[0];
  const sorted = [...servers].sort((left, right) => left.name.localeCompare(right.name));
  return entry.desc ? sorted.reverse() : sorted;
}

export function pageServers(
  servers: Array<ServerVolumeSummaryItem>,
  pagination: PaginationState,
): Array<ServerVolumeSummaryItem> {
  const start = pagination.pageIndex * pagination.pageSize;
  return servers.slice(start, start + pagination.pageSize);
}
