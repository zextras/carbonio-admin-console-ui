/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type DataTableColumnDef, StatusBadge } from '@zextras/ui-components';
import type { TFunction } from 'i18next';

import type { Volume } from '../../../types';
import { LOCAL_VALUE } from '../../constants';

type VolumeCellProps = {
  row: { original: Volume };
};

function storageTypeLabel(t: TFunction, volume: Volume): string {
  if (volume.storeType === LOCAL_VALUE) {
    return t('volume.volume_list.local_block_device', 'Local block device');
  }
  return t('volume.volume_list.object_storage', 'Object storage');
}

function volumePath(volume: Volume): string {
  if (volume.storeType === LOCAL_VALUE) {
    return volume.path ?? '';
  }
  return volume.rootpath ?? '';
}

const VolumeNameCell = ({ row }: VolumeCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="regular">
    {row.original.name ?? ''}
  </ds-text>
);

const VolumePathCell = ({ row }: VolumeCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="light">
    {volumePath(row.original)}
  </ds-text>
);

function createStorageTypeCell(t: TFunction) {
  return function VolumeStorageTypeCell({ row }: VolumeCellProps) {
    return (
      <ds-text as="span" size="small" color="gray0" weight="light">
        {storageTypeLabel(t, row.original)}
      </ds-text>
    );
  };
}

function createFlagCell(t: TFunction, readFlag: (volume: Volume) => boolean) {
  return function VolumeFlagCell({ row }: VolumeCellProps) {
    const enabled = readFlag(row.original);
    const label = enabled ? t('label.yes', 'Yes') : t('label.no', 'No');
    return <StatusBadge tone={enabled ? 'success' : 'danger'} label={label} />;
  };
}

function nameColumn(t: TFunction): DataTableColumnDef<Volume> {
  return {
    id: 'name',
    accessorKey: 'name',
    header: t('volume.volume_header.name', 'Name'),
    enableSorting: true,
    meta: { width: '16rem', fixed: true, primary: true },
    cell: VolumeNameCell,
  };
}

function storageTypeColumn(t: TFunction): DataTableColumnDef<Volume> {
  return {
    id: 'storeType',
    accessorFn: (row) => storageTypeLabel(t, row),
    header: t('volume.volume_header.storageType', 'Storage type'),
    enableSorting: true,
    meta: { width: '12rem' },
    cell: createStorageTypeCell(t),
  };
}

function pathColumn(t: TFunction): DataTableColumnDef<Volume> {
  return {
    id: 'path',
    accessorFn: (row) => volumePath(row),
    header: t('volume.volume_header.path', 'Path'),
    enableSorting: false,
    meta: { width: '18rem' },
    cell: VolumePathCell,
  };
}

function currentColumn(t: TFunction): DataTableColumnDef<Volume> {
  return {
    id: 'current',
    accessorFn: (row) => Boolean(row.isCurrent),
    header: t('volume.volume_header.current', 'Current'),
    enableSorting: false,
    meta: { width: '6rem' },
    cell: createFlagCell(t, (volume) => Boolean(volume.isCurrent)),
  };
}

function compressionColumn(t: TFunction): DataTableColumnDef<Volume> {
  return {
    id: 'compression',
    accessorFn: (row) => Boolean(row.compressed),
    header: t('volume.volume_header.compression', 'Compression'),
    enableSorting: false,
    meta: { width: '6rem' },
    cell: createFlagCell(t, (volume) => Boolean(volume.compressed)),
  };
}

export function buildVolumeListColumns(
  t: TFunction,
  isAdvanced: boolean,
  includeCompression: boolean,
): Array<DataTableColumnDef<Volume>> {
  const columns: Array<DataTableColumnDef<Volume>> = [nameColumn(t)];
  if (isAdvanced) {
    columns.push(storageTypeColumn(t));
  }
  columns.push(pathColumn(t), currentColumn(t));
  if (includeCompression) {
    columns.push(compressionColumn(t));
  }
  return columns;
}
