/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQueryClient } from '@tanstack/react-query';
import {
  type CreateSnackbarFn,
  type DataTableBulkAction,
  type DataTableBulkActionEvent,
  useSnackbar,
} from '@zextras/ui-components';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import {
  batchDeleteCalResources,
  type BatchOutcome,
  batchSetCalResourceStatus,
} from '../../../services/batch-cal-resource-service';
import { domainQueryKeys } from '../../../services/domain-query-keys';
import type { ResourceRow } from './resource-row';

export const RESOURCE_BULK_CLOSE = 'close';
export const RESOURCE_BULK_DELETE = 'delete';

const CLOSED = 'closed';

type BulkActionResult = { undo?: { message: string; onUndo: () => void } } | undefined;

type StatusChange = { id: string; status: string };

type BulkContext = {
  t: TFunction;
  notify: CreateSnackbarFn;
  refreshList: () => void;
};

/**
 * Run one batch request and turn its outcome into the bulk bar's contract:
 * a total failure (request error or nothing succeeded) rejects so the bar
 * keeps the selection; a partial failure resolves after a warning.
 */
async function runBatch(
  request: () => Promise<BatchOutcome>,
  failLabel: string,
  { t, notify, refreshList }: BulkContext,
): Promise<BatchOutcome> {
  let outcome: BatchOutcome;
  try {
    outcome = await request();
  } catch (error) {
    notify({ severity: 'error', label: failLabel });
    throw error;
  } finally {
    refreshList();
  }
  if (outcome.succeededIds.length === 0) {
    notify({ severity: 'error', label: failLabel });
    throw new Error(failLabel);
  }
  if (outcome.failedIds.length > 0) {
    notify({
      severity: 'warning',
      label: t('label.bulk_partial', '{{ok}} succeeded, {{failed}} failed', {
        ok: outcome.succeededIds.length,
        failed: outcome.failedIds.length,
      }),
    });
  }
  return outcome;
}

async function restoreStatuses(changes: Array<StatusChange>, context: BulkContext): Promise<void> {
  const { t, notify, refreshList } = context;
  const failLabel = t('label.resources_restore_failed', 'Could not restore all resources');
  try {
    const outcome = await batchSetCalResourceStatus(changes);
    notify(
      outcome.failedIds.length > 0
        ? { severity: 'error', label: failLabel }
        : { severity: 'success', label: t('label.resources_restored', 'Resources restored') },
    );
  } catch {
    notify({ severity: 'error', label: failLabel });
  } finally {
    refreshList();
  }
}

async function closeResources(
  selected: Array<ResourceRow>,
  context: BulkContext,
): Promise<BulkActionResult> {
  const { t, notify } = context;
  const targets = selected.filter((row) => row.status !== CLOSED);
  if (targets.length === 0) {
    notify({
      severity: 'info',
      label: t('label.resources_already_closed', 'The selected resources are already closed'),
    });
    return undefined;
  }
  const outcome = await runBatch(
    () => batchSetCalResourceStatus(targets.map(({ id }) => ({ id, status: CLOSED }))),
    t('label.resources_close_failed', 'Could not close the selected resources'),
    context,
  );
  const previous = targets
    .filter((row) => outcome.succeededIds.includes(row.id))
    .map(({ id, status }) => ({ id, status }));
  return {
    undo: {
      message: t('label.resources_closed_count', '{{count}} resources closed', {
        count: previous.length,
      }),
      onUndo: () => {
        void restoreStatuses(previous, context);
      },
    },
  };
}

async function deleteResources(
  selected: Array<ResourceRow>,
  context: BulkContext,
): Promise<BulkActionResult> {
  const { t, notify } = context;
  const outcome = await runBatch(
    () => batchDeleteCalResources(selected.map(({ id }) => id)),
    t('label.resources_delete_failed', 'Could not delete the selected resources'),
    context,
  );
  if (outcome.failedIds.length === 0) {
    notify({
      severity: 'success',
      label: t('label.resources_deleted_count', '{{count}} resources deleted', {
        count: outcome.succeededIds.length,
      }),
    });
  }
  return undefined;
}

export function useResourceBulkActions(rows: Array<ResourceRow>): {
  bulkActions: Array<DataTableBulkAction>;
  onBulkAction: (event: DataTableBulkActionEvent) => Promise<BulkActionResult>;
} {
  const [t] = useTranslation();
  const notify = useSnackbar();
  const queryClient = useQueryClient();

  const context: BulkContext = {
    t,
    notify,
    refreshList: () => {
      void queryClient.invalidateQueries({
        queryKey: [...domainQueryKeys.all, 'cal-resource-list'],
      });
    },
  };

  const bulkActions: Array<DataTableBulkAction> = [
    { id: RESOURCE_BULK_CLOSE, label: t('label.close', 'Close'), reversible: true },
    { id: RESOURCE_BULK_DELETE, label: t('label.delete', 'Delete'), danger: true },
  ];

  function onBulkAction(event: DataTableBulkActionEvent): Promise<BulkActionResult> {
    const selected = rows.filter((row) => event.selectedRowIds.includes(row.id));
    if (event.action.id === RESOURCE_BULK_CLOSE) {
      return closeResources(selected, context);
    }
    if (event.action.id === RESOURCE_BULK_DELETE) {
      return deleteResources(selected, context);
    }
    return Promise.resolve(undefined);
  }

  return { bulkActions, onBulkAction };
}
