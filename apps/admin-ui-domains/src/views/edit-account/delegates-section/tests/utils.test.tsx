/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import {
  MANAGE_NO_SEND,
  READ_MAILS_ONLY,
  SEND_MAILS_ONLY,
  SEND_READ_MAILS,
  SEND_READ_MANAGE_MAILS,
} from '../../../../constants';
import {
  buildAdminRightEnvelope,
  buildDelegateRows,
  buildDelegateSaveBatch,
  buildDelegateSearchQuery,
  buildFolderGrant,
  buildFolderRevoke,
  buildSimplifiedGrantBatch,
  buildSimplifiedRevokeBatch,
  getFolderPermForRights,
  getRightsFromGrant,
  isDelegateChosen,
  isDelegateRightsComplete,
  parseDelegateDirectoryOptions,
  rightsIncludeSend,
  selectDelegatesForRemoval,
  selectedDelegateOptions,
  toSimplifiedRightsChecks,
} from '../utils';

const IDENTITIES = [
  {
    grantee: [{ id: 'g-1', name: 'sender@example.com', type: 'usr' }],
    right: [{ _content: 'sendAs' }],
  },
  {
    grantee: [{ id: 'g-2', name: 'writer@example.com', type: 'usr' }],
    folder: [{ id: 'f-1', zid: 'z-1', perm: 'rwidxa' }],
  },
  {
    grantee: [{ id: 'g-3', name: 'reader@example.com', type: 'grp' }],
    folder: [{ id: 'f-2', zid: 'z-2', perm: 'r' }],
  },
];

describe('buildDelegateRows', () => {
  it('should derive the right flags used by the simplified-view filters', () => {
    const rows = buildDelegateRows(IDENTITIES);

    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({
      id: 'g-1',
      sendRights: true,
      readFolder: false,
      writeFolder: false,
    });
    expect(rows[1]).toMatchObject({
      id: 'g-2',
      sendRights: false,
      readFolder: true,
      writeFolder: true,
    });
    expect(rows[2]).toMatchObject({
      id: 'g-3',
      sendRights: false,
      readFolder: true,
      writeFolder: false,
    });
  });

  it('should render the grantee type and rights text in the columns', () => {
    const [sender] = buildDelegateRows(IDENTITIES);
    const typeColumn = sender.columns[1] as React.ReactElement<{ children: string }>;
    const rightsColumn = sender.columns[2] as React.ReactElement<{ children: Array<string> }>;
    expect(typeColumn.props.children).toBe('Single User');
    // two conditional expressions render as two children
    expect(rightsColumn.props.children).toEqual(['Send As', '']);
  });

  it('should return an empty array for an empty list', () => {
    expect(buildDelegateRows([])).toEqual([]);
  });
});

describe('buildDelegateSearchQuery', () => {
  it('should build the combined account + dl filter for searches of 2+ chars', () => {
    expect(buildDelegateSearchQuery('ja')).toBe(
      '(|(&(objectClass=zimbraAccount)(zimbraMailDeliveryAddress=*ja*))(&(objectClass=zimbraDistributionList)(mail=*ja*)))',
    );
  });

  it('should return an empty query below the threshold', () => {
    expect(buildDelegateSearchQuery('j')).toBe('');
    expect(buildDelegateSearchQuery('')).toBe('');
  });
});

describe('parseDelegateDirectoryOptions', () => {
  it('should merge usr and grp entries, excluding the edited account', () => {
    const options = parseDelegateDirectoryOptions(
      {
        account: [
          { id: 'self-id', name: 'self@example.com' },
          { id: 'acc-1', name: 'jane@example.com' },
        ],
        dl: [{ id: 'dl-1', name: 'team@example.com' }],
      },
      'self-id',
    );

    expect(options).toEqual([
      {
        id: 'acc-1',
        label: 'jane@example.com',
        type: 'usr',
        ele: { id: 'acc-1', name: 'jane@example.com' },
      },
      {
        id: 'dl-1',
        label: 'team@example.com',
        type: 'grp',
        ele: { id: 'dl-1', name: 'team@example.com' },
      },
    ]);
  });
});

describe('batch envelope builders', () => {
  const target = {
    targetName: 'jane@example.com',
    granteeType: 'usr',
    granteeName: 'bob@example.com',
    right: 'sendAs',
  };

  it('should build the admin-right envelope', () => {
    expect(buildAdminRightEnvelope(target)).toEqual({
      _jsns: 'urn:zimbraAdmin',
      target: { _content: 'jane@example.com', type: 'account', by: 'name' },
      grantee: { by: 'name', type: 'usr', _content: 'bob@example.com' },
      right: { _content: 'sendAs' },
    });
  });

  it('should build the folder grant envelope', () => {
    expect(
      buildFolderGrant({
        folderIds: '1',
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        perm: 'rwidxa',
      }),
    ).toMatchObject({
      _jsns: 'urn:zimbraMail',
      action: { op: 'grant', id: '1', grant: { perm: 'rwidxa', gt: 'usr', d: 'bob@example.com' } },
    });
  });

  it('should build the folder revoke envelope', () => {
    expect(buildFolderRevoke({ id: 'f-1', zid: 'z-1' })).toEqual({
      _jsns: 'urn:zimbraMail',
      action: { op: '!grant', id: 'f-1', zid: 'z-1' },
    });
  });
});

describe('buildSimplifiedGrantBatch', () => {
  const selected = [{ type: 'usr', ele: { name: 'bob@example.com' } }];

  it('should revoke the other send right the account has when a send option is checked', () => {
    const batch = buildSimplifiedGrantBatch(
      selected,
      {
        sendRightCheck: true,
        sendBehalfRightCheck: false,
        readWriteRightCheck: false,
        readRightCheck: false,
      },
      'jane@example.com',
      [
        {
          grantee: [{ id: 'g-1', name: 'bob@example.com', type: 'usr' }],
          right: [{ _content: 'sendOnBehalfOf' }],
        },
      ],
    );
    expect(batch.revokeUsrRigths).toHaveLength(1);
    expect(batch.revokeUsrRigths[0].right._content).toBe('sendOnBehalfOf');
    expect(batch.grantUsrRigths).toHaveLength(1);
    expect(batch.grantUsrRigths[0].right._content).toBe('sendAs');
    expect(batch.folderUsrRights).toHaveLength(0);
  });

  it('should not revoke a send right the account does not have', () => {
    const batch = buildSimplifiedGrantBatch(
      selected,
      {
        sendRightCheck: true,
        sendBehalfRightCheck: false,
        readWriteRightCheck: false,
        readRightCheck: false,
      },
      'jane@example.com',
      IDENTITIES,
    );
    expect(batch.revokeUsrRigths).toHaveLength(0);
    expect(batch.grantUsrRigths).toHaveLength(1);
    expect(batch.grantUsrRigths[0].right._content).toBe('sendAs');
  });

  it('should build a read/write folder grant when a read option is checked', () => {
    const batch = buildSimplifiedGrantBatch(
      selected,
      {
        sendRightCheck: false,
        sendBehalfRightCheck: false,
        readWriteRightCheck: true,
        readRightCheck: false,
      },
      'jane@example.com',
      [],
    );
    expect(batch.revokeUsrRigths).toHaveLength(0);
    expect(batch.grantUsrRigths).toHaveLength(0);
    expect(batch.folderUsrRights).toHaveLength(1);
    expect(batch.folderUsrRights[0].action.grant.perm).toBe('rwidx');
  });

  it('should build a read-only folder grant when read only is checked', () => {
    const batch = buildSimplifiedGrantBatch(
      selected,
      {
        sendRightCheck: false,
        sendBehalfRightCheck: false,
        readWriteRightCheck: false,
        readRightCheck: true,
      },
      'jane@example.com',
      [],
    );
    expect(batch.folderUsrRights[0].action.grant.perm).toBe('r');
  });
});

describe('toSimplifiedRightsChecks', () => {
  it('should map the read and send choices to the matching checks', () => {
    expect(toSimplifiedRightsChecks('readOnly', 'sendAs')).toEqual({
      readRightCheck: true,
      readWriteRightCheck: false,
      sendRightCheck: true,
      sendBehalfRightCheck: false,
    });
    expect(toSimplifiedRightsChecks('readWrite', 'sendOnBehalf')).toEqual({
      readRightCheck: false,
      readWriteRightCheck: true,
      sendRightCheck: false,
      sendBehalfRightCheck: true,
    });
  });

  it('should map None to no checks', () => {
    expect(toSimplifiedRightsChecks('none', 'none')).toEqual({
      readRightCheck: false,
      readWriteRightCheck: false,
      sendRightCheck: false,
      sendBehalfRightCheck: false,
    });
  });
});

describe('getFolderPermForRights', () => {
  it.each([
    [SEND_MAILS_ONLY, undefined],
    [READ_MAILS_ONLY, 'r'],
    [SEND_READ_MAILS, 'r'],
    [MANAGE_NO_SEND, 'rwidxa'],
    [SEND_READ_MANAGE_MAILS, 'rwidxa'],
  ])('should map %s to the folder perm %s', (rights, perm) => {
    expect(getFolderPermForRights(rights)).toBe(perm);
  });
});

describe('getRightsFromGrant', () => {
  it.each([
    [undefined, false, SEND_MAILS_ONLY],
    ['r', false, READ_MAILS_ONLY],
    ['r', true, SEND_READ_MAILS],
    ['rwidxa', false, MANAGE_NO_SEND],
    ['rwidxa', true, SEND_READ_MANAGE_MAILS],
    ['rwidx', true, SEND_READ_MAILS],
  ])('should map perm %s (send: %s) to %s', (perm, hasSend, expected) => {
    expect(getRightsFromGrant(perm, hasSend)).toBe(expected);
  });

  it.each([
    SEND_MAILS_ONLY,
    READ_MAILS_ONLY,
    SEND_READ_MAILS,
    MANAGE_NO_SEND,
    SEND_READ_MANAGE_MAILS,
  ])('should round-trip %s through save and reopen', (rights) => {
    expect(getRightsFromGrant(getFolderPermForRights(rights), rightsIncludeSend(rights))).toBe(
      rights,
    );
  });
});

describe('buildSimplifiedRevokeBatch', () => {
  it('should build folder revokes for read-type deletions', () => {
    const batch = buildSimplifiedRevokeBatch(
      [{ folder: [{ id: 'f-1', zid: 'z-1' }] }],
      'read',
      'jane@example.com',
    );
    expect(batch.folderUsrRights).toHaveLength(1);
    expect(batch.revokeUsrRigths).toHaveLength(0);
  });

  it('should build a right revoke for send-type deletions', () => {
    const batch = buildSimplifiedRevokeBatch(
      [
        {
          grantee: [{ type: 'usr', name: 'bob@example.com' }],
          right: [{ _content: 'sendAs' }],
        },
      ],
      'send',
      'jane@example.com',
    );
    expect(batch.revokeUsrRigths).toHaveLength(1);
    expect(batch.revokeUsrRigths[0].right._content).toBe('sendAs');
    expect(batch.folderUsrRights).toHaveLength(0);
  });
});

describe('selectDelegatesForRemoval', () => {
  const rows = buildDelegateRows(IDENTITIES);

  it('should return the single selected identity for row removals', () => {
    const selected = selectDelegatesForRemoval('send', true, 'g-1', IDENTITIES, rows);
    expect(selected).toEqual([IDENTITIES[0]]);
  });

  it('should return an empty list when the single selection is not found', () => {
    expect(selectDelegatesForRemoval('send', true, 'missing', IDENTITIES, rows)).toEqual([]);
  });

  it('should return the matching identities for remove-all by rights type', () => {
    expect(selectDelegatesForRemoval('readWrite', false, undefined, IDENTITIES, rows)).toEqual([
      IDENTITIES[1],
    ]);
    expect(selectDelegatesForRemoval('read', false, undefined, IDENTITIES, rows)).toEqual([
      IDENTITIES[2],
    ]);
    expect(selectDelegatesForRemoval('send', false, undefined, IDENTITIES, rows)).toEqual([
      IDENTITIES[0],
    ]);
  });
});

describe('selectedDelegateOptions', () => {
  const alice = {
    id: 'a',
    label: 'alice@example.com',
    type: 'usr',
    ele: { name: 'alice@example.com' },
  };
  const bob = { id: 'b', label: 'bob@example.com', type: 'usr', ele: { name: 'bob@example.com' } };

  it('keeps only the accounts whose chip is still there', () => {
    expect(selectedDelegateOptions([{ label: 'alice@example.com' }], [alice, bob], [])).toEqual([
      alice,
    ]);
  });

  it('adds a chip found in the current search results', () => {
    expect(
      selectedDelegateOptions(
        [{ label: 'alice@example.com' }, { label: 'bob@example.com' }],
        [alice],
        [bob],
      ),
    ).toEqual([alice, bob]);
  });

  it('drops a chip that is neither selected nor in the search results', () => {
    expect(selectedDelegateOptions([{ label: 'typed@example.com' }], [alice], [bob])).toEqual([]);
  });
});

describe('buildDelegateSaveBatch', () => {
  const TARGET = 'jane@example.com';
  const grantee = [{ id: 'g-1', name: 'bob@example.com', type: 'usr' }];
  const stored = {
    grantee,
    right: [{ _content: 'sendAs' }],
    folder: [{ id: '1', zid: 'g-1', perm: 'rwidx' }],
  };

  function save(draft: Record<string, unknown>) {
    return buildDelegateSaveBatch({ original: stored, draft, targetName: TARGET });
  }

  it('changes nothing when an edited delegate is saved as it was, read/write included', () => {
    expect(save({ ...stored, delegeteRights: SEND_READ_MAILS })).toEqual({
      RevokeRightRequest: [],
      GrantRightRequest: [],
      FolderActionRequest: [],
    });
  });

  it('swaps only the send right when the sending mode changes', () => {
    const batch = save({
      ...stored,
      right: [{ _content: 'sendOnBehalfOf' }],
      delegeteRights: SEND_READ_MAILS,
    });
    expect(batch.RevokeRightRequest).toEqual([
      buildAdminRightEnvelope({
        targetName: TARGET,
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        right: 'sendAs',
      }),
    ]);
    expect(batch.GrantRightRequest).toEqual([
      buildAdminRightEnvelope({
        targetName: TARGET,
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        right: 'sendOnBehalfOf',
      }),
    ]);
    expect(batch.FolderActionRequest).toEqual([]);
  });

  it('grants the new folder permission over the old one when the rights option changes', () => {
    const batch = save({ ...stored, delegeteRights: SEND_READ_MANAGE_MAILS });
    expect(batch.RevokeRightRequest).toEqual([]);
    expect(batch.GrantRightRequest).toEqual([]);
    expect(batch.FolderActionRequest).toEqual([
      buildFolderGrant({
        folderIds: '1',
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        perm: 'rwidxa',
      }),
    ]);
  });

  it('revokes the folder grants when the new rights do not read folders', () => {
    const batch = save({ ...stored, delegeteRights: SEND_MAILS_ONLY });
    expect(batch.FolderActionRequest).toEqual([buildFolderRevoke({ id: '1', zid: 'g-1' })]);
    expect(batch.RevokeRightRequest).toEqual([]);
    expect(batch.GrantRightRequest).toEqual([]);
  });

  it('grants every right of a new delegate', () => {
    const batch = buildDelegateSaveBatch({
      original: undefined,
      draft: { grantee, right: [{ _content: 'sendAs' }], delegeteRights: SEND_READ_MAILS },
      targetName: TARGET,
    });
    expect(batch.RevokeRightRequest).toEqual([]);
    expect(batch.GrantRightRequest).toEqual([
      buildAdminRightEnvelope({
        targetName: TARGET,
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        right: 'sendAs',
      }),
    ]);
    expect(batch.FolderActionRequest).toEqual([
      buildFolderGrant({
        folderIds: '1',
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        perm: 'r',
      }),
    ]);
  });

  it('grants a new delegate that reads mail on all folders', () => {
    const batch = buildDelegateSaveBatch({
      original: undefined,
      draft: { grantee, delegeteRights: READ_MAILS_ONLY },
      targetName: TARGET,
    });
    expect(batch.FolderActionRequest).toEqual([
      buildFolderGrant({
        folderIds: '1',
        granteeType: 'usr',
        granteeName: 'bob@example.com',
        perm: 'r',
      }),
    ]);
  });
});

describe('isDelegateChosen', () => {
  it('needs an account picked with its type', () => {
    expect(isDelegateChosen({})).toBe(false);
    expect(isDelegateChosen({ grantee: [{ name: '', type: 'usr' }] })).toBe(false);
    expect(isDelegateChosen({ grantee: [{ name: 'bob@example.com', type: '' }] })).toBe(false);
    expect(isDelegateChosen({ grantee: [{ name: 'bob@example.com', type: 'usr' }] })).toBe(true);
  });
});

describe('isDelegateRightsComplete', () => {
  const sendAs = [{ _content: 'sendAs' }];

  it('needs a rights option', () => {
    expect(isDelegateRightsComplete({})).toBe(false);
  });

  it('needs a sending mode for the options that send', () => {
    expect(isDelegateRightsComplete({ delegeteRights: SEND_MAILS_ONLY })).toBe(false);
    expect(isDelegateRightsComplete({ delegeteRights: SEND_MAILS_ONLY, right: sendAs })).toBe(true);
    expect(isDelegateRightsComplete({ delegeteRights: SEND_READ_MANAGE_MAILS })).toBe(false);
    expect(
      isDelegateRightsComplete({ delegeteRights: SEND_READ_MANAGE_MAILS, right: sendAs }),
    ).toBe(true);
  });

  it('needs nothing more for the options that only read: they share all folders', () => {
    expect(isDelegateRightsComplete({ delegeteRights: READ_MAILS_ONLY })).toBe(true);
    expect(isDelegateRightsComplete({ delegeteRights: MANAGE_NO_SEND })).toBe(true);
  });
});
