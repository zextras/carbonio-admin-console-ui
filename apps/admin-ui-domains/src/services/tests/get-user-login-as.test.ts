/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { postSoapFetchRequest } from '@zextras/ui-shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getUserLoginAs } from '../get-user-login-as';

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

describe('getUserLoginAs', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('requests the authenticated user Login as permission', async () => {
    mockPostSoapFetchRequest.mockResolvedValue(
      response({ ok: true, response: { success: true } }),
    );

    await expect(getUserLoginAs()).resolves.toBe(true);
    expect(mockPostSoapFetchRequest).toHaveBeenCalledWith(
      '/service/admin/soap/zextras',
      {
        _jsns: 'urn:zimbraAdmin',
        module: 'ZxAdmin',
        action: 'getUserLoginAs',
      },
      'zextras',
    );
  });

  it('returns false when success is absent or false', async () => {
    mockPostSoapFetchRequest
      .mockResolvedValueOnce(response({ ok: true, response: { success: false } }))
      .mockResolvedValueOnce(response({ ok: true, response: {} }));

    await expect(getUserLoginAs()).resolves.toBe(false);
    await expect(getUserLoginAs()).resolves.toBe(false);
  });

  it('throws when response content is missing', async () => {
    mockPostSoapFetchRequest.mockResolvedValue({ Body: { response: {} } });

    await expect(getUserLoginAs()).rejects.toThrow('Missing getUserLoginAs response content');
  });

  it('throws when response content is malformed', async () => {
    mockPostSoapFetchRequest.mockResolvedValue({
      Body: { response: { content: 'not-json' } },
    });

    await expect(getUserLoginAs()).rejects.toThrow(SyntaxError);
  });
});
