/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export const RESOURCE_TYPE = {
  LOCATION: 'Location',
  EQUIPMENT: 'Equipment',
} as const;

export const TRUE_FALSE = {
  TRUE: 'TRUE',
  FALSE: 'FALSE',
} as const;

export const STATUS = {
  ACTIVE: 'active',
  CLOSED: 'closed',
} as const;

export const SCHEDULE_POLICY_TYPE = {
  AUTO_ACCEPT: 1,
  MANUAL_ACCEPT: 2,
  AUTO_ACCEPT_ALWAYS: 3,
  NO_AUTO_ACCEPT: 4,
} as const;

export type SchedulePolicy = (typeof SCHEDULE_POLICY_TYPE)[keyof typeof SCHEDULE_POLICY_TYPE];

type TrueFalse = (typeof TRUE_FALSE)[keyof typeof TRUE_FALSE];

export function resolveSchedulePolicy(
  autoAccept: string | undefined,
  autoDeclineIfBusy: string | undefined,
): SchedulePolicy {
  if (autoAccept === 'TRUE' && autoDeclineIfBusy === 'TRUE') {
    return SCHEDULE_POLICY_TYPE.AUTO_ACCEPT;
  }
  if (autoAccept === 'FALSE' && autoDeclineIfBusy === 'TRUE') {
    return SCHEDULE_POLICY_TYPE.MANUAL_ACCEPT;
  }
  if (autoAccept === 'TRUE' && autoDeclineIfBusy === 'FALSE') {
    return SCHEDULE_POLICY_TYPE.AUTO_ACCEPT_ALWAYS;
  }
  return SCHEDULE_POLICY_TYPE.NO_AUTO_ACCEPT;
}

/** The two calendar attributes a scheduling policy is stored as. */
export function schedulePolicyAttrs(policy: SchedulePolicy): {
  zimbraCalResAutoAcceptDecline: TrueFalse;
  zimbraCalResAutoDeclineIfBusy: TrueFalse;
} {
  const autoAccept =
    policy === SCHEDULE_POLICY_TYPE.AUTO_ACCEPT ||
    policy === SCHEDULE_POLICY_TYPE.AUTO_ACCEPT_ALWAYS;
  const declineIfBusy =
    policy === SCHEDULE_POLICY_TYPE.AUTO_ACCEPT || policy === SCHEDULE_POLICY_TYPE.MANUAL_ACCEPT;
  return {
    zimbraCalResAutoAcceptDecline: autoAccept ? TRUE_FALSE.TRUE : TRUE_FALSE.FALSE,
    zimbraCalResAutoDeclineIfBusy: declineIfBusy ? TRUE_FALSE.TRUE : TRUE_FALSE.FALSE,
  };
}
