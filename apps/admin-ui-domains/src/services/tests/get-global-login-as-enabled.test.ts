/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, it, vi } from 'vitest';

const mockPostSoapFetchRequest = vi.hoisted(() => vi.fn());

vi.mock('@zextras/ui-shared', () => ({
  postSoapFetchRequest: mockPostSoapFetchRequest,
}));

import {
  getGlobalLoginAsEnabled,
  parseGlobalLoginAsEnabled,
} from '../get-global-login-as-enabled';

function makeSoapResponse(content: unknown) {
  return { Body: { response: { content: JSON.stringify(content) } } };
}

describe('get-global-login-as-enabled', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns false (default disabled) when response content is missing', () => {
    expect(parseGlobalLoginAsEnabled({ Body: { response: {} } })).toBe(false);
  });

  it.each([
    { scenario: 'values entry is missing (default disabled)', response: {}, expected: false },
    {
      scenario: 'value is true',
      response: { values: [{ attribute: 'loginAsUserDisabled', value: true }] },
      expected: false,
    },
    {
      scenario: 'only inheritedValue is true',
      response: { values: [{ attribute: 'loginAsUserDisabled', inheritedValue: true }] },
      expected: false,
    },
    {
      scenario: 'only inheritedValue is false',
      response: { values: [{ attribute: 'loginAsUserDisabled', inheritedValue: false }] },
      expected: true,
    },
    {
      scenario: 'value is false, overriding inheritedValue',
      response: {
        values: [{ attribute: 'loginAsUserDisabled', value: false, inheritedValue: true }],
      },
      expected: true,
    },
  ])('returns $expected when $scenario', ({ response, expected }) => {
    expect(parseGlobalLoginAsEnabled(makeSoapResponse({ ok: true, response }))).toBe(expected);
  });

  it('throws when SOAP response contains a fault', async () => {
    mockPostSoapFetchRequest.mockResolvedValue({
      Body: {
        Fault: { Reason: { Text: 'Service error' } },
      },
    });

    await expect(getGlobalLoginAsEnabled()).rejects.toThrow('Service error');
  });

  it('requests global loginAsUserDisabled attribute', async () => {
    mockPostSoapFetchRequest.mockResolvedValue(
      makeSoapResponse({
        ok: true,
        response: { values: [{ attribute: 'loginAsUserDisabled', value: false }] },
      }),
    );

    await expect(getGlobalLoginAsEnabled()).resolves.toBe(true);

    expect(mockPostSoapFetchRequest).toHaveBeenCalledWith(
      '/service/admin/soap/zextras',
      expect.objectContaining({
        module: 'ZxConfig',
        action: 'global',
        command: 'get',
        attribute: 'loginAsUserDisabled',
      }),
      'zextras',
    );
  });
});
