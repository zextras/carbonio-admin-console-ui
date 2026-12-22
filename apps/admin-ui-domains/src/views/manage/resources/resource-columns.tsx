/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { type DataTableColumnDef, StatusBadge } from '@zextras/ui-components';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { getAccountStatusBadgeTone, getStatusDisplay } from '../../../utils/status';
import { formatLastAccess, type ResourceRow } from './resource-row';

/**
 * Server field each sortable column sorts by: SearchDirectory sorts one attribute at a time,
 * and the column ids are not attribute names for type, status and last access.
 */
export const RESOURCE_SORT_FIELDS = {
  displayName: 'displayName',
  name: 'name',
  type: 'zimbraCalResType',
  status: 'zimbraAccountStatus',
  lastAccess: 'zimbraLastLogonTimestamp',
} as const;

const RESOURCE_TYPE_LABELS: Record<string, { key: string; defaultValue: string }> = {
  Location: { key: 'label.location', defaultValue: 'Location' },
  Equipment: { key: 'label.equipment', defaultValue: 'Equipment' },
};

type ResourceCellProps = {
  row: { original: ResourceRow };
};

const ResourceText = ({
  children,
  weight = 'light',
}: {
  children: React.ReactNode;
  weight?: 'light' | 'regular';
}) => (
  <ds-text as="span" size="small" color="gray0" weight={weight}>
    {children}
  </ds-text>
);

const DisplayNameCell = ({ row }: ResourceCellProps) => (
  <ResourceText weight="regular">{row.original.displayName || ' '}</ResourceText>
);

const EmailCell = ({ row }: ResourceCellProps) => (
  <ResourceText>{row.original.name || ' '}</ResourceText>
);

const TypeCell = ({ row }: ResourceCellProps) => {
  const [t] = useTranslation();
  const label = RESOURCE_TYPE_LABELS[row.original.type];
  return (
    <ResourceText>
      {label ? t(label.key, label.defaultValue) : row.original.type || ' '}
    </ResourceText>
  );
};

const StatusCell = ({ row }: ResourceCellProps) => {
  const [t] = useTranslation();
  const { status } = row.original;
  const { label } = getStatusDisplay(status, t);
  return <StatusBadge tone={getAccountStatusBadgeTone(status)} label={label} />;
};

const LastAccessCell = ({ row }: ResourceCellProps) => {
  const [t] = useTranslation();
  return (
    <ResourceText>
      {formatLastAccess(row.original.lastLogon, t('label.never_logged_in', 'Never logged In'))}
    </ResourceText>
  );
};

const DescriptionCell = ({ row }: ResourceCellProps) => (
  <ResourceText>{row.original.description || ' '}</ResourceText>
);

export function buildResourceColumns(t: TFunction): Array<DataTableColumnDef<ResourceRow>> {
  return [
    {
      id: 'displayName',
      accessorKey: 'displayName',
      header: t('label.resource', 'Resource'),
      enableSorting: true,
      meta: { width: '20%', fixed: true, primary: true },
      cell: DisplayNameCell,
    },
    {
      id: 'name',
      accessorKey: 'name',
      header: t('label.email', 'Email'),
      enableSorting: true,
      meta: { width: '22%', fixed: true, copyable: true },
      cell: EmailCell,
    },
    {
      id: 'type',
      accessorKey: 'type',
      header: t('label.type', 'Type'),
      enableSorting: true,
      meta: { width: '10%' },
      cell: TypeCell,
    },
    {
      id: 'status',
      accessorKey: 'status',
      header: t('label.status', 'Status'),
      enableSorting: true,
      meta: { width: '10%' },
      cell: StatusCell,
    },
    {
      id: 'lastAccess',
      accessorKey: 'lastLogon',
      header: t('label.last_access', 'Last Access'),
      enableSorting: true,
      // Most recent first. Without it the first direction depends on the data: TanStack reads it
      // from the first row with a value, and resources that never logged in have none.
      sortDescFirst: true,
      meta: { width: '14%' },
      cell: LastAccessCell,
    },
    {
      id: 'description',
      accessorKey: 'description',
      header: t('label.description', 'Description'),
      enableSorting: false,
      meta: { width: '24%' },
      cell: DescriptionCell,
    },
  ];
}
