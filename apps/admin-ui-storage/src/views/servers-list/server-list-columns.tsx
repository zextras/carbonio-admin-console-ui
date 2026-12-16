/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type DataTableColumnDef, StatusBadge } from '@zextras/ui-components';
import type { TFunction } from 'i18next';

import { type ServerVolumeSummaryItem } from '../../services/server-volume-summary-service';

type ServerCellProps = {
  row: { original: ServerVolumeSummaryItem };
};

const ServerNameCell = ({ row }: ServerCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="regular">
    {row.original.name}
  </ds-text>
);

const ServerCountCell = ({ value }: { value: number | undefined }) => (
  <ds-text as="span" size="small" color="gray0" weight="light">
    {value ?? '\u00a0'}
  </ds-text>
);

const ServerPrimaryCell = ({ row }: ServerCellProps) => (
  <ServerCountCell value={row.original.primaries} />
);

const ServerSecondaryCell = ({ row }: ServerCellProps) => (
  <ServerCountCell value={row.original.secondaries} />
);

const ServerIndexCell = ({ row }: ServerCellProps) => (
  <ServerCountCell value={row.original.indexes} />
);

function createServerHsmCell(t: TFunction) {
  return function ServerHsmCell({ row }: ServerCellProps) {
    const scheduled = Boolean(row.original.hsmScheduled);
    const label = scheduled ? t('label.scheduled', 'Scheduled') : t('label.disabled', 'Disabled');
    return <StatusBadge tone={scheduled ? 'success' : 'neutral'} label={label} />;
  };
}

function createServerIndexerCell(t: TFunction) {
  return function ServerIndexerCell({ row }: ServerCellProps) {
    const running = Boolean(row.original.indexer?.running);
    const label = running ? t('volume.running', 'Running') : t('volume.not_running', 'Not Running');
    return <StatusBadge tone={running ? 'success' : 'neutral'} label={label} />;
  };
}

const ServerDescriptionCell = ({ row }: ServerCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="light">
    {row.original.description || '\u00a0'}
  </ds-text>
);

function serverNameColumn(t: TFunction): DataTableColumnDef<ServerVolumeSummaryItem> {
  return {
    id: 'name',
    accessorKey: 'name',
    header: t('volume.server_list_header.server_name', 'Server name'),
    enableSorting: true,
    meta: { width: '16rem', fixed: true, primary: true },
    cell: ServerNameCell,
  };
}

function descriptionColumn(t: TFunction): DataTableColumnDef<ServerVolumeSummaryItem> {
  return {
    id: 'description',
    accessorKey: 'description',
    header: t('volume.server_list_header.description', 'Description'),
    enableSorting: false,
    meta: { width: '14rem' },
    cell: ServerDescriptionCell,
  };
}

export function buildServerListColumns(
  t: TFunction,
  isAdvanced: boolean,
): Array<DataTableColumnDef<ServerVolumeSummaryItem>> {
  if (!isAdvanced) {
    return [serverNameColumn(t), descriptionColumn(t)];
  }
  return [
    serverNameColumn(t),
    {
      id: 'primaries',
      accessorKey: 'primaries',
      header: t('volume.server_list_header.primary', 'Primary'),
      enableSorting: false,
      meta: { width: '4rem' },
      cell: ServerPrimaryCell,
    },
    {
      id: 'secondaries',
      accessorKey: 'secondaries',
      header: t('volume.server_list_header.secondary', 'Secondary'),
      enableSorting: false,
      meta: { width: '4.5rem' },
      cell: ServerSecondaryCell,
    },
    {
      id: 'indexes',
      accessorKey: 'indexes',
      header: t('volume.server_list_header.index', 'Index'),
      enableSorting: false,
      meta: { width: '4rem' },
      cell: ServerIndexCell,
    },
    {
      id: 'hsm',
      accessorFn: (row) => Boolean(row.hsmScheduled),
      header: t('volume.server_list_header.hsm_schedule', 'HSM schedule'),
      enableSorting: false,
      meta: { width: '8.5rem' },
      cell: createServerHsmCell(t),
    },
    {
      id: 'indexer',
      accessorFn: (row) => Boolean(row.indexer?.running),
      header: t('volume.server_list_header.indexer', 'Indexer'),
      enableSorting: false,
      meta: { width: '8.5rem' },
      cell: createServerIndexerCell(t),
    },
    descriptionColumn(t),
  ];
}
