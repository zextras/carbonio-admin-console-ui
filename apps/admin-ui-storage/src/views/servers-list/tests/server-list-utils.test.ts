/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { ServerVolumeSummaryItem } from '../../../services/server-volume-summary-service';
import { clampPageIndex, pageServers, sortServersByName } from '../server-list-utils';

const SERVERS: Array<ServerVolumeSummaryItem> = [
  { name: 'bravo.test.com', description: 'B' },
  { name: 'alpha.test.com', description: 'A' },
  { name: 'charlie.test.com', description: 'C' },
];

describe('server list utils', () => {
  describe('clampPageIndex', () => {
    it('keeps the page when it is still valid', () => {
      expect(clampPageIndex({ pageIndex: 1, pageSize: 10 }, 25)).toEqual({
        pageIndex: 1,
        pageSize: 10,
      });
    });

    it('clamps to the last available page when the result set shrinks', () => {
      expect(clampPageIndex({ pageIndex: 4, pageSize: 10 }, 12)).toEqual({
        pageIndex: 1,
        pageSize: 10,
      });
    });

    it('clamps to page 0 for an empty result set', () => {
      expect(clampPageIndex({ pageIndex: 2, pageSize: 10 }, 0)).toEqual({
        pageIndex: 0,
        pageSize: 10,
      });
    });
  });

  describe('sortServersByName', () => {
    it('sorts ascending by default', () => {
      expect(
        sortServersByName(SERVERS, [{ id: 'name', desc: false }]).map((server) => server.name),
      ).toEqual(['alpha.test.com', 'bravo.test.com', 'charlie.test.com']);
    });

    it('sorts descending when requested', () => {
      expect(
        sortServersByName(SERVERS, [{ id: 'name', desc: true }]).map((server) => server.name),
      ).toEqual(['charlie.test.com', 'bravo.test.com', 'alpha.test.com']);
    });

    it('falls back to name ascending when sorting is empty', () => {
      expect(sortServersByName(SERVERS, []).map((server) => server.name)).toEqual([
        'alpha.test.com',
        'bravo.test.com',
        'charlie.test.com',
      ]);
    });
  });

  describe('pageServers', () => {
    it('returns the requested page slice', () => {
      const many = Array.from({ length: 12 }, (_, index) => ({
        name: `server-${String(index + 1).padStart(2, '0')}.test.com`,
        description: '',
      }));

      expect(
        pageServers(many, { pageIndex: 1, pageSize: 10 }).map((server) => server.name),
      ).toEqual(['server-11.test.com', 'server-12.test.com']);
    });
  });
});
