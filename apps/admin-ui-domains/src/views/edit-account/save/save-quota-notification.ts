/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { QuotaNotificationSaveResult } from '@zextras/ui-shared';
import type { TFunction } from 'i18next';

import type { SaveContext, SaveDeps } from './types';

function getErrorLabel(t: TFunction, result: QuotaNotificationSaveResult): string {
  if (result.content === 'failed' && result.interval === 'failed') {
    return t(
      'account_details.quota_notification.save_error_both',
      'The quota notification message and frequency could not be saved. Please try again.',
    );
  }
  if (result.content === 'failed') {
    return t(
      'account_details.quota_notification.save_error_content',
      'The quota notification message could not be saved. Please try again.',
    );
  }
  return t(
    'account_details.quota_notification.save_error_interval',
    'The quota notification frequency could not be saved. Please try again.',
  );
}

export type SaveQuotaNotificationOutcome = 'saved' | 'forbidden';

export function getQuotaNotificationForbiddenLabel(t: TFunction, othersSaved: boolean): string {
  if (othersSaved) {
    return t(
      'account_details.quota_notification.forbidden_others_saved',
      'The other changes have been saved. You do not have permission to change the quota notification settings.',
    );
  }
  return t(
    'account_details.quota_notification.forbidden',
    'You do not have permission to change the quota notification settings.',
  );
}

export async function saveQuotaNotification(
  deps: SaveDeps,
  ctx: SaveContext,
): Promise<SaveQuotaNotificationOutcome> {
  if (!deps.quotaNotification.isDirty) {
    return 'saved';
  }
  const result = await deps.quotaNotification.save();
  if (result.content !== 'failed' && result.interval !== 'failed') {
    return 'saved';
  }
  if (result.forbidden) {
    return 'forbidden';
  }
  if (result.focusField) {
    ctx.focusField(`quotaNotification.${result.focusField}`);
  }
  ctx.errorSnackbar(getErrorLabel(ctx.t, result));
  throw new Error('Quota notification save failed');
}
