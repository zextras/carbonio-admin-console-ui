/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { PaginationState, SortingState } from '@tanstack/react-table';

import type { S3Connector, S3ConnectorRow, TestS3ConnectorRequest } from '../../../types';
import { ZIMBRA_ADMIN_URN } from '../../constants';

export const LABEL_SORT: SortingState = [{ id: 'label', desc: false }];

const SORTABLE_IDS = new Set(['label', 'bucketName']);

function storeTypeOrDefault(storeType: string | undefined): string {
  if (!storeType) {
    return 'S3';
  }
  return storeType;
}

export function toS3ConnectorRow(connector: S3Connector): S3ConnectorRow {
  return {
    uuid: connector.uuid,
    id: connector.uuid,
    label: connector.label ?? '',
    bucketName: connector.bucketName ?? '',
    region: connector.region ?? '',
    url: connector.url ?? '',
    accessKey: connector.accessKey ?? '',
    prefix: connector.prefix ?? '',
    insecureHttps: String(connector.insecureHttps ?? false),
    notes: connector.notes ?? '',
    storeType: storeTypeOrDefault(connector.storeType),
    'usage in external backup': connector['usage in external backup'] ?? '',
    'usage in powerstore volumes': connector['usage in powerstore volumes'] ?? '',
    'usage in powerstore volume': connector['usage in powerstore volume'] ?? '',
    usage: connector.usage ?? '',
  };
}

export function filterS3Connectors(
  connectors: Array<S3ConnectorRow>,
  search: string,
): Array<S3ConnectorRow> {
  const query = search.trim().toLowerCase();
  if (query === '') {
    return connectors;
  }
  return connectors.filter(
    (connector) =>
      connector.label.toLowerCase().includes(query) ||
      connector.bucketName.toLowerCase().includes(query),
  );
}

export function normalizeS3Sorting(sorting: SortingState): SortingState {
  const sortableOnly = sorting.filter((entry) => SORTABLE_IDS.has(entry.id)).slice(0, 1);
  return sortableOnly.length > 0 ? sortableOnly : LABEL_SORT;
}

function sortValue(connector: S3ConnectorRow, columnId: string): string {
  if (columnId === 'bucketName') {
    return connector.bucketName;
  }
  return connector.label;
}

export function sortS3Connectors(
  connectors: Array<S3ConnectorRow>,
  sorting: SortingState,
): Array<S3ConnectorRow> {
  const entry = sorting.find((item) => SORTABLE_IDS.has(item.id)) ?? LABEL_SORT[0];
  const sorted = [...connectors].sort((left, right) =>
    sortValue(left, entry.id).localeCompare(sortValue(right, entry.id)),
  );
  return entry.desc ? sorted.reverse() : sorted;
}

export function clampPageIndex(pagination: PaginationState, rowCount: number): PaginationState {
  const maxPageIndex = Math.max(0, Math.ceil(rowCount / pagination.pageSize) - 1);
  return pagination.pageIndex > maxPageIndex
    ? { ...pagination, pageIndex: maxPageIndex }
    : pagination;
}

export function pageS3Connectors(
  connectors: Array<S3ConnectorRow>,
  pagination: PaginationState,
): Array<S3ConnectorRow> {
  const start = pagination.pageIndex * pagination.pageSize;
  return connectors.slice(start, start + pagination.pageSize);
}

export function buildTestS3ConnectorRequest(connector: S3ConnectorRow): TestS3ConnectorRequest {
  return {
    _jsns: ZIMBRA_ADMIN_URN,
    module: 'ZxPowerstore',
    action: 'testS3Connector',
    uuid: connector.uuid,
    label: connector.label,
    bucketName: connector.bucketName,
    url: connector.url.trim() || '-',
    region: connector.region,
    insecureHttps: connector.insecureHttps === 'true',
  };
}
