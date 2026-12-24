/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { TFunction } from 'i18next';

import type { Volume } from '../../../../types';
import { buildVolumeListColumns } from '../volume-list-columns';

const t = ((_key: string, fallback: string) => fallback) as unknown as TFunction;

const LOCAL_VOLUME: Volume = {
  id: 1,
  name: 'message1',
  path: '/opt/zextras/store',
  rootpath: '/should-not-show',
  storeType: 'LOCAL',
  isCurrent: true,
  compressed: false,
};

const S3_VOLUME: Volume = {
  id: 2,
  name: 'minio',
  path: '/should-not-show',
  rootpath: '/s3/root',
  storeType: 'S3',
  isCurrent: 0,
  compressed: true,
};

function columnById(isAdvanced: boolean, includeCompression: boolean, id: string) {
  return buildVolumeListColumns(t, isAdvanced, includeCompression).find(
    (column) => column.id === id,
  );
}

function readAccessor(isAdvanced: boolean, includeCompression: boolean, id: string, row: Volume) {
  const column = columnById(isAdvanced, includeCompression, id);
  if (!column || !('accessorFn' in column) || typeof column.accessorFn !== 'function') {
    throw new Error(`Expected an accessor function for ${id}`);
  }
  return column.accessorFn(row, 0);
}

function readBadgeLabel(isAdvanced: boolean, includeCompression: boolean, id: string, row: Volume) {
  const column = columnById(isAdvanced, includeCompression, id);
  if (!column || typeof column.cell !== 'function') {
    throw new Error(`Expected a cell renderer for ${id}`);
  }
  const element = column.cell({ row: { original: row } } as never) as {
    props?: { label?: string };
  };
  if (typeof element.props?.label !== 'string') {
    throw new Error(`Expected a badge label for ${id}`);
  }
  return element.props.label;
}

describe('buildVolumeListColumns', () => {
  it('returns community primary columns without storage type', () => {
    const columns = buildVolumeListColumns(t, false, true);

    expect(columns.map((column) => column.id)).toEqual(['name', 'path', 'current', 'compression']);
    expect(columns.map((column) => column.header)).toEqual([
      'Name',
      'Path',
      'Current',
      'Compression',
    ]);
    expect(columns.map((column) => column.enableSorting)).toEqual([true, false, false, false]);
  });

  it('returns advanced primary columns with a sortable storage type', () => {
    const columns = buildVolumeListColumns(t, true, true);

    expect(columns.map((column) => column.id)).toEqual([
      'name',
      'storeType',
      'path',
      'current',
      'compression',
    ]);
    expect(columns.map((column) => column.header)).toEqual([
      'Name',
      'Storage type',
      'Path',
      'Current',
      'Compression',
    ]);
    expect(columns.map((column) => column.enableSorting)).toEqual([
      true,
      true,
      false,
      false,
      false,
    ]);
  });

  it('omits compression for the indexer table', () => {
    const columns = buildVolumeListColumns(t, true, false);

    expect(columns.map((column) => column.id)).toEqual(['name', 'storeType', 'path', 'current']);
    expect(columns.find((column) => column.id === 'compression')).toBeUndefined();
  });

  it('reads the local path and the object-storage root path', () => {
    expect(readAccessor(true, true, 'path', LOCAL_VOLUME)).toBe('/opt/zextras/store');
    expect(readAccessor(true, true, 'path', S3_VOLUME)).toBe('/s3/root');
  });

  it('reads storage type labels and yes or no badges', () => {
    expect(readAccessor(true, true, 'storeType', LOCAL_VOLUME)).toBe('Local block device');
    expect(readAccessor(true, true, 'storeType', S3_VOLUME)).toBe('Object storage');
    expect(readBadgeLabel(true, true, 'current', LOCAL_VOLUME)).toBe('Yes');
    expect(readBadgeLabel(true, true, 'current', S3_VOLUME)).toBe('No');
    expect(readBadgeLabel(true, true, 'compression', LOCAL_VOLUME)).toBe('No');
    expect(readBadgeLabel(true, true, 'compression', S3_VOLUME)).toBe('Yes');
  });
});
