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
  type DataTableBulkUndo,
  useSnackbar,
} from '@zextras/ui-components';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import {
  type BatchOutcome,
  batchSetCalResourceStatus,
} from '../../../services/batch-cal-resource-service';
import { domainQueryKeys } from '../../../services/domain-query-keys';
import type { ResourceRow } from './resource-row';

export const RESOURCE_BULK_ACTIVATE = 'activate';
export const RESOURCE_BULK_CLOSE = 'close';

type BulkActionResult = { undo?: DataTableBulkUndo } | undefined;

type StatusChange = { id: string; status: string };

type BulkContext = {
  t: TFunction;
  notify: CreateSnackbarFn;
  refreshList: () => void;
};

/**
 * Run one batch request and turn its outcome into the bulk bar's contract:
 * a total failure (request error or nothing succeeded) rejects so the bar
 * keeps the selection; a partial failure resolves, and the caller reports it.
 */
async function runBatch(
  request: () => Promise<BatchOutcome>,
  failLabel: string,
  { notify, refreshList }: BulkContext,
): Promise<BatchOutcome> {
  const outcome = await request()
    .catch((error: unknown) => {
      notify({ severity: 'error', label: failLabel });
      throw error;
    })
    .finally(refreshList);
  if (outcome.succeededIds.length === 0) {
    notify({ severity: 'error', label: failLabel });
    throw new Error(failLabel);
  }
  return outcome;
}

/** A bulk action that sets the selected resources to one status, with the texts it shows. */
type StatusAction = {
  id: string;
  status: string;
  label: (t: TFunction) => string;
  doneLabel: (t: TFunction, count: number) => string;
  alreadyLabel: (t: TFunction) => string;
  failedLabel: (t: TFunction) => string;
};

/** The status actions of the bulk bar, in button order. */
const STATUS_ACTIONS: ReadonlyArray<StatusAction> = [
  {
    id: RESOURCE_BULK_ACTIVATE,
    status: 'active',
    label: (t) => t('label.activate', 'Activate'),
    doneLabel: (t, count) =>
      t('label.resources_activated_count', '{{count}} resources activated', { count }),
    alreadyLabel: (t) =>
      t('label.resources_already_active', 'The selected resources are already active'),
    failedLabel: (t) =>
      t('label.resources_activate_failed', 'Could not activate the selected resources'),
  },
  {
    id: RESOURCE_BULK_CLOSE,
    status: 'closed',
    label: (t) => t('label.close', 'Close'),
    doneLabel: (t, count) =>
      t('label.resources_closed_count', '{{count}} resources closed', { count }),
    alreadyLabel: (t) =>
      t('label.resources_already_closed', 'The selected resources are already closed'),
    failedLabel: (t) => t('label.resources_close_failed', 'Could not close the selected resources'),
  },
];

/**
 * What the undo snackbar says after a status action: how many changed, or, when some failed,
 * how many succeeded and failed as a warning, which stays until closed.
 */
function undoMessage(
  action: StatusAction,
  outcome: BatchOutcome,
  t: TFunction,
): Pick<DataTableBulkUndo, 'message' | 'severity'> {
  return outcome.failedIds.length > 0
    ? {
        severity: 'warning',
        message: t('label.bulk_partial', '{{ok}} succeeded, {{failed}} failed', {
          ok: outcome.succeededIds.length,
          failed: outcome.failedIds.length,
        }),
      }
    : { severity: 'success', message: action.doneLabel(t, outcome.succeededIds.length) };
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

/**
 * Set the selected resources that are not in the action's status yet to it, and offer an undo
 * that puts each one back to the status it had.
 */
async function setResourcesStatus(
  selected: Array<ResourceRow>,
  action: StatusAction,
  context: BulkContext,
): Promise<BulkActionResult> {
  const { t, notify } = context;
  const targets = selected.filter((row) => row.status !== action.status);
  if (targets.length === 0) {
    notify({ severity: 'info', label: action.alreadyLabel(t) });
    return undefined;
  }
  const outcome = await runBatch(
    () => batchSetCalResourceStatus(targets.map(({ id }) => ({ id, status: action.status }))),
    action.failedLabel(t),
    context,
  );
  const previous = targets
    .filter((row) => outcome.succeededIds.includes(row.id))
    .map(({ id, status }) => ({ id, status }));
  return {
    undo: {
      ...undoMessage(action, outcome, t),
      onUndo: () => {
        void restoreStatuses(previous, context);
      },
    },
  };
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

  const bulkActions: Array<DataTableBulkAction> = STATUS_ACTIONS.map((action) => ({
    id: action.id,
    label: action.label(t),
    reversible: true,
  }));

  function onBulkAction(event: DataTableBulkActionEvent): Promise<BulkActionResult> {
    const selected = rows.filter((row) => event.selectedRowIds.includes(row.id));
    const statusAction = STATUS_ACTIONS.find((action) => action.id === event.action.id);
    return statusAction
      ? setResourcesStatus(selected, statusAction, context)
      : Promise.resolve(undefined);
  }

  return { bulkActions, onBulkAction };
}
