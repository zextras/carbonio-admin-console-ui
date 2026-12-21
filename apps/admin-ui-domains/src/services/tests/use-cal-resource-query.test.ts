/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { withSystemResourceExclusion } from '../use-cal-resource';

describe('withSystemResourceExclusion', () => {
  it('returns the bare exclusion when there is no query', () => {
    expect(withSystemResourceExclusion('')).toBe('(!(zimbraIsSystemAccount=TRUE))');
  });

  it('AND-combines the exclusion with the query', () => {
    expect(withSystemResourceExclusion('(|(mail=*a*))')).toBe(
      '(&(|(mail=*a*))(!(zimbraIsSystemAccount=TRUE)))',
    );
  });
});
