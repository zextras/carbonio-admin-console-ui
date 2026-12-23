/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  resolveSchedulePolicy,
  SCHEDULE_POLICY_TYPE,
  schedulePolicyAttrs,
} from '../resource-constants';

describe('schedulePolicyAttrs', () => {
  it.each([1, 2, 3, 4] as const)('round-trips policy %i through the two attributes', (policy) => {
    const attrs = schedulePolicyAttrs(policy);

    expect(
      resolveSchedulePolicy(
        attrs.zimbraCalResAutoAcceptDecline,
        attrs.zimbraCalResAutoDeclineIfBusy,
      ),
    ).toBe(policy);
  });

  it('maps manual acceptance to auto-decline only', () => {
    expect(schedulePolicyAttrs(SCHEDULE_POLICY_TYPE.MANUAL_ACCEPT)).toEqual({
      zimbraCalResAutoAcceptDecline: 'FALSE',
      zimbraCalResAutoDeclineIfBusy: 'TRUE',
    });
  });
});
