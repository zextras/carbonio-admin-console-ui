/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { batchService } from '@zextras/ui-shared';

import { ZIMBRA_ADMIN_URN } from '../constants';

export type BatchOutcome = { succeededIds: Array<string>; failedIds: Array<string> };

type BatchItemResponse = { requestId?: string };

const MODIFY_RESPONSE_KEY = 'ModifyCalendarResourceResponse';
const DELETE_RESPONSE_KEY = 'DeleteCalendarResourceResponse';

function toItemList(value: unknown): Array<BatchItemResponse> {
  if (Array.isArray(value)) {
    return value as Array<BatchItemResponse>;
  }
  return value ? [value as BatchItemResponse] : [];
}

/**
 * Correlate a BatchResponse with the requested ids through `requestId`:
 * an id is succeeded only when its response is present, anything else
 * (Fault entries, missing responses) is failed.
 */
export function parseBatchOutcome(
  response: Record<string, unknown> | undefined,
  responseKey: string,
  requestedIds: Array<string>,
): BatchOutcome {
  const answered = new Set(toItemList(response?.[responseKey]).map((item) => item.requestId));
  return {
    succeededIds: requestedIds.filter((id) => answered.has(id)),
    failedIds: requestedIds.filter((id) => !answered.has(id)),
  };
}

export async function batchSetCalResourceStatus(
  items: Array<{ id: string; status: string }>,
): Promise<BatchOutcome> {
  const response = await batchService({
    _jsns: 'urn:zimbra',
    onerror: 'continue',
    ModifyCalendarResourceRequest: items.map(({ id, status }) => ({
      _jsns: ZIMBRA_ADMIN_URN,
      requestId: id,
      id,
      a: [{ n: 'zimbraAccountStatus', _content: status }],
    })),
  });
  return parseBatchOutcome(
    response,
    MODIFY_RESPONSE_KEY,
    items.map(({ id }) => id),
  );
}

export async function batchDeleteCalResources(ids: Array<string>): Promise<BatchOutcome> {
  const response = await batchService({
    _jsns: 'urn:zimbra',
    onerror: 'continue',
    DeleteCalendarResourceRequest: ids.map((id) => ({
      _jsns: ZIMBRA_ADMIN_URN,
      requestId: id,
      id,
    })),
  });
  return parseBatchOutcome(response, DELETE_RESPONSE_KEY, ids);
}
