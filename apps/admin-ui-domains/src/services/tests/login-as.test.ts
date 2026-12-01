/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { postSoapFetchRequest } from '@zextras/ui-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { addLoginAs, deleteLoginAs, getLoginAs } from '../login-as';

vi.mock('@zextras/ui-shared', () => ({
  postSoapFetchRequest: vi.fn(),
}));

const mockPostSoapFetchRequest = vi.mocked(postSoapFetchRequest);

function response(content: unknown) {
  return {
    Body: {
      response: {
        content: JSON.stringify(content),
      },
    },
  };
}

describe('Login as user service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('gets the grant using the account ID', async () => {
    mockPostSoapFetchRequest.mockResolvedValue(
      response({ ok: true, response: { success: true } }),
    );

    await expect(getLoginAs('acc-1')).resolves.toBe(true);
    expect(mockPostSoapFetchRequest).toHaveBeenCalledWith(
      '/service/admin/soap/zextras',
      {
        _jsns: 'urn:zimbraAdmin',
        module: 'ZxAdmin',
        action: 'getLoginAs',
        accountId: 'acc-1',
      },
      'zextras',
    );
  });

  it('maps NO_SUCH_GRANT to a disabled toggle', async () => {
    mockPostSoapFetchRequest.mockResolvedValue(
      response({ ok: false, error: { code: 'NO_SUCH_GRANT' } }),
    );

    await expect(getLoginAs('acc-1')).resolves.toBe(false);
  });

  it('adds and deletes the grant with their expected account properties', async () => {
    mockPostSoapFetchRequest.mockResolvedValue(response({ ok: true, response: { success: true } }));

    await addLoginAs('acc-1');
    await deleteLoginAs('acc-1');

    expect(mockPostSoapFetchRequest).toHaveBeenNthCalledWith(
      1,
      '/service/admin/soap/zextras',
      expect.objectContaining({ action: 'addLoginAs', accountId: 'acc-1' }),
      'zextras',
    );
    expect(mockPostSoapFetchRequest).toHaveBeenNthCalledWith(
      2,
      '/service/admin/soap/zextras',
      expect.objectContaining({ action: 'deleteLoginAs', accountId: 'acc-1' }),
      'zextras',
    );
  });
});
