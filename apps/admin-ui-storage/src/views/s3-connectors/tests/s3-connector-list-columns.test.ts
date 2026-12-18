/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { TFunction } from 'i18next';

import { buildS3ConnectorListColumns } from '../s3-connector-list-columns';

const t = (((_key: string, fallback: string) => fallback) as unknown) as TFunction;

describe('buildS3ConnectorListColumns', () => {
  it('returns descriptive name, bucket name, and id', () => {
    const columns = buildS3ConnectorListColumns(t);

    expect(columns.map((column) => column.id)).toEqual(['label', 'bucketName', 'id']);
    expect(columns.map((column) => column.header)).toEqual([
      'Descriptive name',
      'Bucket name',
      'ID',
    ]);
    expect(columns.map((column) => column.enableSorting)).toEqual([true, true, false]);
  });
});
