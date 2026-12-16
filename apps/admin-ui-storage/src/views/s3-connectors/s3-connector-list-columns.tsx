/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type DataTableColumnDef } from '@zextras/ui-components';
import type { TFunction } from 'i18next';

import type { S3ConnectorRow } from '../../../types';

type ConnectorCellProps = {
  row: { original: S3ConnectorRow };
};

const DescriptiveNameCell = ({ row }: ConnectorCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="regular">
    {row.original.label || '\u00a0'}
  </ds-text>
);

const BucketNameCell = ({ row }: ConnectorCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="light">
    {row.original.bucketName || '\u00a0'}
  </ds-text>
);

const ConnectorIdCell = ({ row }: ConnectorCellProps) => (
  <ds-text as="span" size="small" color="gray0" weight="light">
    {row.original.uuid || '\u00a0'}
  </ds-text>
);

export function buildS3ConnectorListColumns(
  t: TFunction,
): Array<DataTableColumnDef<S3ConnectorRow>> {
  return [
    {
      id: 'label',
      accessorKey: 'label',
      header: t('label.descriptive_name', 'Descriptive name'),
      enableSorting: true,
      meta: { width: '30%', fixed: true, primary: true },
      cell: DescriptiveNameCell,
    },
    {
      id: 'bucketName',
      accessorKey: 'bucketName',
      header: t('label.bucket_name', 'Bucket name'),
      enableSorting: true,
      meta: { width: '25%' },
      cell: BucketNameCell,
    },
    {
      id: 'id',
      accessorFn: (row) => row.uuid,
      header: t('label.id', 'ID'),
      enableSorting: false,
      meta: { width: '35%' },
      cell: ConnectorIdCell,
    },
  ];
}
