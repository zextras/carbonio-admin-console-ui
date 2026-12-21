/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { format } from 'date-fns';

import { formatLastAccess, toResourceRow } from '../resource-row';

describe('toResourceRow', () => {
  it('flattens the directory attributes of a resource', () => {
    const entry = {
      id: 'r1',
      name: 'room@x.com',
      a: [
        { n: 'displayName', _content: 'Room' },
        { n: 'zimbraAccountStatus', _content: 'closed' },
        { n: 'zimbraCalResType', _content: 'Location' },
        { n: 'description', _content: 'Big' },
      ],
    };

    expect(toResourceRow(entry)).toEqual({
      id: 'r1',
      name: 'room@x.com',
      displayName: 'Room',
      status: 'closed',
      type: 'Location',
      lastLogon: undefined,
      description: 'Big',
      entry,
    });
  });

  it('uses empty strings for missing attributes', () => {
    const entry = { id: 'r2', name: 'car@x.com', a: [] };

    expect(toResourceRow(entry)).toMatchObject({
      displayName: '',
      status: '',
      type: '',
      lastLogon: undefined,
      description: '',
    });
  });
});

describe('formatLastAccess', () => {
  it('returns the never label without a timestamp', () => {
    expect(formatLastAccess(undefined, 'Never')).toBe('Never');
  });

  it('formats the timestamp in 24-hour local time', () => {
    const local = new Date(Date.UTC(2026, 1, 15, 23, 5));

    expect(formatLastAccess('20260215230500.000Z', 'Never')).toBe(
      format(local, 'yy/MM/dd | HH:mm'),
    );
    expect(formatLastAccess('20260215230500.000Z', 'Never')).toMatch(/ \| \d{2}:05$/);
  });
});
