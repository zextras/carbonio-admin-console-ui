/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { QuotaNotificationIntervalDays, QuotaNotificationPlaceholder } from './types';

export const QUOTA_NOTIFICATION_SUBJECT_MAX_LENGTH = 150;
export const QUOTA_NOTIFICATION_BODY_MAX_LENGTH = 2000;

/** The character counter becomes visible from this fraction of the limit. */
export const QUOTA_NOTIFICATION_COUNTER_THRESHOLD = 0.9;

export const QUOTA_NOTIFICATION_INTERVALS: ReadonlyArray<QuotaNotificationIntervalDays> = [
	1, 7, 14, 30,
];

/** Re-notification interval the backend applies when no COS or account sets one. */
export const QUOTA_NOTIFICATION_DEFAULT_INTERVAL: QuotaNotificationIntervalDays = 7;

export const QUOTA_NOTIFICATION_PLACEHOLDERS: ReadonlyArray<QuotaNotificationPlaceholder> = [
	'usedQuota',
	'totalQuota',
	'displayName',
	'emailAddress',
];

export function getQuotaNotificationPlaceholderToken(
	placeholder: QuotaNotificationPlaceholder,
): string {
	return `{{${placeholder}}}`;
}
