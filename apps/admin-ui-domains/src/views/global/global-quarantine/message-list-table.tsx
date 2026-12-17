/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { PaginationState, Updater } from '@tanstack/react-table';
import {
  type DataTableColumnDef,
  DataTableCustomize,
  DataTableLiveRegion,
  DataTablePagination,
  DataTableRoot,
  type DataTableRowAction,
  DataTableTable,
  DataTableTableFooter,
  DataTableToolbar,
} from '@zextras/ui-components';
import { resolveTableStatus } from '@zextras/ui-shared';
import { useTranslation } from 'react-i18next';

import { RECORD_DISPLAY_LIMIT } from '../../../constants';
import { getDateTime, getScoreColor } from './quarantine-message-normalizer';
import type { IncompleteMessage } from './quarantine-types';

type MessageListTableProps = {
  messages: Array<IncompleteMessage>;
  total: number;
  pagination: PaginationState;
  onPaginationChange: (updater: Updater<PaginationState>) => void;
  isPending: boolean;
  isError?: boolean;
  onRetry?: () => void;
  onOpenMessage: (message: IncompleteMessage) => void;
};

type MessageCellProps = {
  row: { original: IncompleteMessage };
};

const MessageDateCell = ({ row }: MessageCellProps) => (
  <ds-text as="span" size="small" weight="regular" color="gray0">
    {getDateTime(row.original.date)}
  </ds-text>
);

const MessageSenderCell = ({ row }: MessageCellProps) => (
  <ds-text as="span" size="small" weight="light" color="gray0">
    {row.original.envelopeFrom || '\u00a0'}
  </ds-text>
);

const MessageSubjectCell = ({ row }: MessageCellProps) => (
  <ds-text as="span" size="small" weight="light" color="gray0">
    {row.original.subject || '\u00a0'}
  </ds-text>
);

const MessageScoreCell = ({ row }: MessageCellProps) => (
  <ds-text as="span" size="small" weight="bold" color={getScoreColor(row.original.score)}>
    {row.original.score ?? '\u00a0'}
  </ds-text>
);

const MessageReasonCell = ({ row }: MessageCellProps) => (
  <ds-text as="span" size="small" weight="light" color="gray0">
    {row.original.reason || '\u00a0'}
  </ds-text>
);

export const MessageListTable = ({
  messages,
  total,
  pagination,
  onPaginationChange,
  isPending,
  isError = false,
  onRetry,
  onOpenMessage,
}: MessageListTableProps) => {
  const [t] = useTranslation();
  const tableStatus = resolveTableStatus(isPending, isError, total);
  const showPagination = total > RECORD_DISPLAY_LIMIT;

  const rowActions: Array<DataTableRowAction> = [
    { id: 'view', label: t('label.view_message', 'View message') },
  ];

  const columns: Array<DataTableColumnDef<IncompleteMessage>> = [
    {
      id: 'date_time',
      accessorFn: (row) => row.date,
      header: t('label.date_time', 'Date & Time'),
      enableSorting: false,
      meta: { width: '15%', fixed: true },
      cell: MessageDateCell,
    },
    {
      id: 'sender',
      accessorFn: (row) => row.envelopeFrom ?? '',
      header: t('label.sender', 'Sender'),
      enableSorting: false,
      meta: { width: '25%' },
      cell: MessageSenderCell,
    },
    {
      id: 'subject',
      accessorKey: 'subject',
      header: t('label.subject', 'Subject'),
      enableSorting: false,
      meta: { width: '25%', primary: true, fixed: true },
      cell: MessageSubjectCell,
    },
    {
      id: 'score',
      accessorFn: (row) => row.score ?? '',
      header: t('label.score', 'Score'),
      enableSorting: false,
      meta: { width: '10%', align: 'right' },
      cell: MessageScoreCell,
    },
    {
      id: 'reason',
      accessorFn: (row) => row.reason ?? '',
      header: t('label.reason', 'Reason'),
      enableSorting: false,
      meta: { width: '25%' },
      cell: MessageReasonCell,
    },
  ];

  return (
    <DataTableRoot
      data={messages}
      columns={columns}
      getRowId={(row) => row.id}
      primaryColumnId="subject"
      getRowLabel={(row) => row.subject || row.envelopeFrom || row.id}
      manualPagination
      rowCount={total}
      state={{ pagination }}
      onPaginationChange={onPaginationChange}
      persistenceKey="admin.domains.global-quarantine-messages"
      rowActions={rowActions}
      rowActionsMode="direct"
      onRowAction={({ action, row }) => {
        if (action.id === 'view') {
          onOpenMessage(row);
        }
      }}
    >
      <DataTableLiveRegion />
      <DataTableToolbar>
        <DataTableCustomize />
      </DataTableToolbar>
      <DataTableTable
        aria-label={t('label.messages', 'Messages')}
        status={tableStatus}
        onRetry={() => {
          onRetry?.();
        }}
        onRowClick={onOpenMessage}
        emptyTitle={t('label.this_list_is_empty', 'This list is empty.')}
        errorTitle={t('label.something_went_wrong', 'Something went wrong')}
        errorDescription={t(
          'label.error_loading_quarantine_messages',
          'Failed to load quarantine messages. Please try again.',
        )}
        retryLabel={t('label.retry', 'Retry')}
      />
      {tableStatus !== 'loading' &&
        tableStatus !== 'error' &&
        (showPagination ? (
          <DataTablePagination />
        ) : (
          <DataTableTableFooter paginationThreshold={RECORD_DISPLAY_LIMIT} />
        ))}
    </DataTableRoot>
  );
};
