/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { isValidEmail } from '../../utility/utils';

/** The recovery email is optional: an empty one is not invalid. */
export function isInvalidRecoveryEmail(address: string | undefined): boolean {
  return !!address && !isValidEmail(address);
}
