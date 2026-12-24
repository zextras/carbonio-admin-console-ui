/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  DataTableLiveRegion,
  DataTableRoot,
  type DataTableRowAction,
  DataTableTable,
  DataTableTableFooter,
} from '@zextras/ui-components';
import { resolveTableStatus } from '@zextras/ui-shared';
import { useTranslation } from 'react-i18next';

import type { Volume } from '../../../types';
import { buildVolumeListColumns } from './volume-list-columns';

const RESULT_COUNT_THRESHOLD = Number.MAX_SAFE_INTEGER;

type VolumeDataTableProps = {
  readonly label: string;
  readonly emptyTitle: string;
  readonly volumes: Array<Volume>;
  readonly isAdvanced: boolean;
  readonly includeCompression: boolean;
  readonly isPending: boolean;
  readonly isError: boolean;
  readonly onRetry: () => void;
  readonly onOpen: (volume: Volume) => void;
};

export const VolumeDataTable = ({
  label,
  emptyTitle,
  volumes,
  isAdvanced,
  includeCompression,
  isPending,
  isError,
  onRetry,
  onOpen,
}: VolumeDataTableProps) => {
  const [t] = useTranslation();
  const columns = buildVolumeListColumns(t, isAdvanced, includeCompression);
  const tableStatus = resolveTableStatus(isPending, isError, volumes.length);
  const rowActions: Array<DataTableRowAction> = [
    { id: 'view', label: t('volume.view_details', 'View details') },
  ];
  const showFooter = tableStatus !== 'loading' && tableStatus !== 'error';

  return (
    <DataTableRoot
      data={volumes}
      columns={columns}
      getRowId={(row) => String(row.id ?? '')}
      primaryColumnId="name"
      getRowLabel={(row) => row.name ?? ''}
      manualSorting={false}
      manualPagination
      rowCount={volumes.length}
      rowActions={rowActions}
      onRowAction={({ row }) => {
        onOpen(row);
      }}
    >
      <DataTableLiveRegion />
      <DataTableTable
        aria-label={label}
        status={tableStatus}
        onRetry={onRetry}
        onRowClick={onOpen}
        emptyTitle={emptyTitle}
        // An empty string suppresses the default filter hint. Null is treated as missing.
        emptyDescription=""
        errorTitle={t('label.something_went_wrong', 'Something went wrong')}
        errorDescription={t(
          'volume.could_not_load_volumes',
          'We could not load volumes. Try again.',
        )}
        retryLabel={t('label.retry', 'Retry')}
      />
      {showFooter && <DataTableTableFooter paginationThreshold={RESULT_COUNT_THRESHOLD} />}
    </DataTableRoot>
  );
};
