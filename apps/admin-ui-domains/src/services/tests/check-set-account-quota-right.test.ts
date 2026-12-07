/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

vi.mock('@zextras/ui-shared', () => ({ soapFetch: vi.fn() }));

import { soapFetch } from '@zextras/ui-shared';

import { checkSetAccountQuotaRight } from '../check-set-account-quota-right';

const soapFetchMock = soapFetch as unknown as Mock;

describe('checkSetAccountQuotaRight', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should ask the mailbox for the set-quota right of the admin on the account, both by id', async () => {
    soapFetchMock.mockResolvedValue({ allow: true });

    await expect(checkSetAccountQuotaRight('account-id', 'admin-id')).resolves.toBe(true);

    expect(soapFetchMock).toHaveBeenCalledWith('CheckRight', {
      _jsns: 'urn:zimbraAdmin',
      target: { _content: 'account-id', type: 'account', by: 'id' },
      grantee: { _content: 'admin-id', type: 'usr', by: 'id' },
      right: { _content: 'set.account.zimbraHABSeniorityIndex' },
    });
  });

  it('should be false when the right is not granted or the response is unexpected', async () => {
    soapFetchMock.mockResolvedValueOnce({ allow: false });
    await expect(checkSetAccountQuotaRight('account-id', 'admin-id')).resolves.toBe(false);

    soapFetchMock.mockResolvedValueOnce(undefined);
    await expect(checkSetAccountQuotaRight('account-id', 'admin-id')).resolves.toBe(false);
  });
});
