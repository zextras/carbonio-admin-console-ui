/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { PaginationState, RowSelectionState, SortingState } from '@tanstack/react-table';
import type { DataTableFiltersState } from '@zextras/ui-components';
import { isEqual } from 'lodash-es';
import { useState } from 'react';

export type UseServerTableStateOptions = {
  /** Change of this key resets ALL table state (e.g. a domain id on a kept-mounted route). */
  resetKey?: string;
  /** Initial page size. Default: 25 */
  pageSize?: number;
  totalRowCount?: number;
  /** Sorting applied on mount and restored after a resetKey change. */
  initialSorting?: SortingState;
};

export function clampPaginationToRowCount(
  pagination: PaginationState,
  totalRowCount: number | undefined,
): PaginationState {
  if (totalRowCount === undefined) {
    return pagination;
  }
  const maxPageIndex = Math.max(0, Math.ceil(totalRowCount / pagination.pageSize) - 1);
  return pagination.pageIndex > maxPageIndex
    ? { ...pagination, pageIndex: maxPageIndex }
    : pagination;
}

type Updater<T> = T | ((prev: T) => T);

function applyQueryShapeValue<T>(
  current: T,
  next: Updater<T>,
  apply: (value: T) => void,
): boolean {
  const value = typeof next === 'function' ? (next as (prev: T) => T)(current) : next;
  apply(value);
  return !isEqual(value, current);
}

export function useServerTableState({
  resetKey,
  pageSize = 25,
  totalRowCount,
  initialSorting = [],
}: UseServerTableStateOptions = {}) {
  const [sortingState, setSortingState] = useState<SortingState>(initialSorting);
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [searchStringState, setSearchStringState] = useState('');
  const [filtersState, setFiltersState] = useState<DataTableFiltersState>({});

  function resetPageAndSelection(): void {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    setRowSelection({});
  }

  const setSorting = (next: Updater<SortingState>): void => {
    if (applyQueryShapeValue(sortingState, next, setSortingState)) {
      resetPageAndSelection();
    }
  };
  const setSearchString = (next: Updater<string>): void => {
    if (applyQueryShapeValue(searchStringState, next, setSearchStringState)) {
      resetPageAndSelection();
    }
  };
  const setFilters = (next: Updater<DataTableFiltersState>): void => {
    if (applyQueryShapeValue(filtersState, next, setFiltersState)) {
      resetPageAndSelection();
    }
  };

  // #5b: reset everything when the reset key changes (e.g. switching
  // entity on a kept-mounted route must not keep stale state).
  const [appliedResetKey, setAppliedResetKey] = useState(resetKey);
  if (appliedResetKey !== resetKey) {
    setAppliedResetKey(resetKey);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    setRowSelection({});
    setSearchStringState('');
    setFiltersState({});
    setSortingState(initialSorting);
  }

  const clampedPagination = clampPaginationToRowCount(pagination, totalRowCount);
  if (clampedPagination.pageIndex !== pagination.pageIndex) {
    setPagination((prev) => clampPaginationToRowCount(prev, totalRowCount));
  }

  return {
    sorting: sortingState,
    setSorting,
    pagination,
    setPagination,
    rowSelection,
    setRowSelection,
    searchString: searchStringState,
    setSearchString,
    filters: filtersState,
    setFilters,
  };
}
