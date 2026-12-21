/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { parseBatchOutcome } from '../batch-cal-resource-service';

describe('parseBatchOutcome', () => {
  it('splits requested ids by the requestId of each response and fault', () => {
    const response = {
      ModifyCalendarResourceResponse: [{ requestId: 'a' }, { requestId: 'c' }],
      Fault: [{ requestId: 'b', Reason: { Text: 'no' } }],
    };

    expect(parseBatchOutcome(response, 'ModifyCalendarResourceResponse', ['a', 'b', 'c'])).toEqual({
      succeededIds: ['a', 'c'],
      failedIds: ['b'],
    });
  });

  it('treats every request as failed without a response', () => {
    expect(parseBatchOutcome(undefined, 'DeleteCalendarResourceResponse', ['a'])).toEqual({
      succeededIds: [],
      failedIds: ['a'],
    });
  });

  it('accepts a single response object instead of an array', () => {
    const response = { DeleteCalendarResourceResponse: { requestId: 'a' } };

    expect(parseBatchOutcome(response, 'DeleteCalendarResourceResponse', ['a', 'b'])).toEqual({
      succeededIds: ['a'],
      failedIds: ['b'],
    });
  });
});
