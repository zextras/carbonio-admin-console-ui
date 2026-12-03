/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { TFunction } from 'i18next';

import { buildServerListColumns } from '../server-list-columns';

const t = ((key: string, fallback?: string) => fallback ?? key) as TFunction;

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
    const hsmColumn = columns.find((column) => column.id === 'hsm') as {
      accessorFn: (row: { hsmScheduled?: boolean; indexer?: { running: boolean } }) => boolean;
    };
    const indexerColumn = columns.find((column) => column.id === 'indexer') as {
      accessorFn: (row: { hsmScheduled?: boolean; indexer?: { running: boolean } }) => boolean;
    };
    const row = {
      hsmScheduled: true,
      indexer: { running: false },
    };

    expect(hsmColumn.accessorFn(row)).toBe(true);
    expect(indexerColumn.accessorFn(row)).toBe(false);
  });
});
