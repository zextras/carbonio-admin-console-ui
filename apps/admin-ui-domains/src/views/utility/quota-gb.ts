/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { round } from 'lodash-es';

import { BytesToGB, GbToBytes } from './utils';

const GB_DECIMALS = 6;

export function quotaBytesToGB(bytes: number): number {
  return round(BytesToGB(bytes), GB_DECIMALS);
}

export function quotaGBToBytes(quotaGB: string): number {
  return Math.round(GbToBytes(Number.parseFloat(quotaGB)));
}

export function isQuotaGBOrEmpty(value: string): boolean {
  return value === '' || /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(value);
}
