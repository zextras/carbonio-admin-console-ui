/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { TFunction } from 'i18next';

import type { ServerVolumeSummaryItem } from '../../../services/server-volume-summary-service';
import { buildServerListColumns } from '../server-list-columns';

const t = (((_key: string, fallback: string) => fallback) as unknown) as TFunction;
function readAccessor(
  column: ReturnType<typeof buildServerListColumns>[number] | undefined,
  row: ServerVolumeSummaryItem,
): unknown {
  if (!column || !('accessorFn' in column) || typeof column.accessorFn !== 'function') {
    throw new Error('Expected an accessor function');
  }
  return column.accessorFn(row, 0);
}

describe('buildServerListColumns', () => {
  it('returns the community column set', () => {
    const columns = buildServerListColumns(t, false);

    expect(columns.map((column) => column.id)).toEqual(['name', 'description']);
    expect(columns[0]?.header).toBe('Server name');
    expect(columns[1]?.header).toBe('Description');
  });

  it('returns the advanced column set with description last', () => {
    const columns = buildServerListColumns(t, true);

    expect(columns.map((column) => column.id)).toEqual([
      'name',
      'primaries',
      'secondaries',
      'indexes',
      'hsm',
      'indexer',
      'description',
    ]);
    expect(columns[0]?.header).toBe('Server name');
    expect(columns[4]?.header).toBe('HSM schedule');
    expect(columns[5]?.header).toBe('Indexer');
  });

  it('reads HSM and indexer values through accessor functions', () => {
    const columns = buildServerListColumns(t, true);
    const row: ServerVolumeSummaryItem = {
      name: 'mailstore.test.com',
      description: '',
      hsmScheduled: true,
      indexer: { running: false },
    };

    expect(readAccessor(columns.find((column) => column.id === 'hsm'), row)).toBe(true);
    expect(readAccessor(columns.find((column) => column.id === 'indexer'), row)).toBe(false);
  });
});
