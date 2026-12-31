/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { remove } from 'lodash-es';

import type { SaveContext, SaveDeps } from './types';

export type PasswordChangeResult = 'skipped' | 'changed';

export async function savePassword(
  values: Record<string, any>,
  saved: Record<string, any>,
  modifiedKeys: Array<string>,
  deps: SaveDeps,
  ctx: SaveContext,
): Promise<PasswordChangeResult> {
  if (!values.password && !values.repeatPassword) {
    return 'skipped';
  }
  if (!modifiedKeys.includes('password') && !modifiedKeys.includes('repeatPassword')) {
    return 'skipped';
  }
  try {
    await deps.setPassword.mutateAsync({ id: saved.zimbraId, newPassword: values.password });
  } catch (error) {
    ctx.notifySaveError(error as { message?: string });
    throw error;
  }
  void ctx.flushAccountCache();
  remove(modifiedKeys, (ele) => ele === 'password' || ele === 'repeatPassword');
  return 'changed';
}
