/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { toModifyAttrList } from '../modify-account';

describe('toModifyAttrList', () => {
  it('splits multi-valued attributes into repeated entries', () => {
    expect(
      toModifyAttrList({
        zimbraPrefCalendarForwardInvitesTo: 'a@x.com, b@x.com',
        description: 'd',
      }),
    ).toEqual([
      { n: 'zimbraPrefCalendarForwardInvitesTo', _content: 'a@x.com' },
      { n: 'zimbraPrefCalendarForwardInvitesTo', _content: 'b@x.com' },
      { n: 'description', _content: 'd' },
    ]);
  });

  it('keeps an emptied multi-valued attribute as one empty entry', () => {
    expect(toModifyAttrList({ zimbraPrefCalendarForwardInvitesTo: '' })).toEqual([
      { n: 'zimbraPrefCalendarForwardInvitesTo', _content: '' },
    ]);
  });
});
