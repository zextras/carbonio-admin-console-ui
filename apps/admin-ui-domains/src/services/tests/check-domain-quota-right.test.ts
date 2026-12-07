/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';

vi.mock('@zextras/ui-shared', () => ({ soapFetch: vi.fn() }));

import { soapFetch } from '@zextras/ui-shared';

import { checkDomainQuotaRight } from '../check-domain-quota-right';

const soapFetchMock = soapFetch as unknown as Mock;

describe('checkDomainQuotaRight', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should ask the mailbox for the domain quota right of the admin, identified by id', async () => {
    soapFetchMock.mockResolvedValue({ allow: true });

    await expect(checkDomainQuotaRight('example.com', 'admin-id')).resolves.toBe(true);

    expect(soapFetchMock).toHaveBeenCalledWith('CheckRight', {
      _jsns: 'urn:zimbraAdmin',
      target: { _content: 'example.com', type: 'domain', by: 'name' },
      grantee: { _content: 'admin-id', type: 'usr', by: 'id' },
      right: { _content: 'getDomainQuotaUsage' },
    });
  });

  it('should be false when the right is not granted or the response is unexpected', async () => {
    soapFetchMock.mockResolvedValueOnce({ allow: false });
    await expect(checkDomainQuotaRight('example.com', 'admin-id')).resolves.toBe(false);

    soapFetchMock.mockResolvedValueOnce(undefined);
    await expect(checkDomainQuotaRight('example.com', 'admin-id')).resolves.toBe(false);
  });
});
