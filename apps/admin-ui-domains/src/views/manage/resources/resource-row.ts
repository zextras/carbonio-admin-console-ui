/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { format, parse } from 'date-fns';

import type { ResourceEntry } from '../../../services/use-cal-resource';

export type ResourceRow = {
  id: string;
  name: string;
  displayName: string;
  status: string;
  type: string;
  lastLogon: string | undefined;
  description: string;
  /** Original directory entry, handed to the edit view. */
  entry: ResourceEntry;
};

function getAttr(entry: ResourceEntry, name: string): string | undefined {
  return entry.a?.find((attr) => attr.n === name)?._content;
}

export function toResourceRow(entry: ResourceEntry): ResourceRow {
  return {
    id: entry.id,
    name: entry.name,
    displayName: getAttr(entry, 'displayName') ?? '',
    status: getAttr(entry, 'zimbraAccountStatus') ?? '',
    type: getAttr(entry, 'zimbraCalResType') ?? '',
    lastLogon: getAttr(entry, 'zimbraLastLogonTimestamp'),
    description: getAttr(entry, 'description') ?? '',
    entry,
  };
}

export function formatLastAccess(timestamp: string | undefined, neverLabel: string): string {
  if (!timestamp) {
    return neverLabel;
  }
  return format(parse(timestamp, 'yyyyMMddHHmmss.SSSX', new Date()), 'yy/MM/dd | HH:mm');
}
