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

  it('returns true when response content is missing', () => {
    expect(parseGlobalLoginAsEnabled({ Body: { response: {} } })).toBe(true);
  });

  it('returns true when values entry is missing', () => {
    const response = makeSoapResponse({
      ok: true,
      response: {},
    });

    expect(parseGlobalLoginAsEnabled(response)).toBe(true);
  });

  it('returns false when value is false', () => {
    const response = makeSoapResponse({
      ok: true,
      response: { values: [{ attribute: 'enableLoginAs', value: false }] },
    });

    expect(parseGlobalLoginAsEnabled(response)).toBe(false);
  });

  it('returns false when inheritedValue is false', () => {
    const response = makeSoapResponse({
      ok: true,
      response: { values: [{ attribute: 'enableLoginAs', inheritedValue: false }] },
    });

    expect(parseGlobalLoginAsEnabled(response)).toBe(false);
  });

  it('returns true when value and inheritedValue are true', () => {
    const response = makeSoapResponse({
      ok: true,
      response: { values: [{ attribute: 'enableLoginAs', value: true, inheritedValue: true }] },
    });

    expect(parseGlobalLoginAsEnabled(response)).toBe(true);
  });

  it('throws when SOAP response contains a fault', async () => {
    mockPostSoapFetchRequest.mockResolvedValue({
      Body: {
        Fault: { Reason: { Text: 'Service error' } },
      },
    });

    await expect(getGlobalLoginAsEnabled()).rejects.toThrow('Service error');
  });

  it('requests global enableLoginAs attribute', async () => {
    mockPostSoapFetchRequest.mockResolvedValue(
      makeSoapResponse({
        ok: true,
        response: { values: [{ attribute: 'enableLoginAs', value: true }] },
      }),
    );

    await expect(getGlobalLoginAsEnabled()).resolves.toBe(true);

    expect(mockPostSoapFetchRequest).toHaveBeenCalledWith(
      '/service/admin/soap/zextras',
      expect.objectContaining({
        module: 'ZxConfig',
        action: 'global',
        command: 'get',
        attribute: 'enableLoginAs',
      }),
      'zextras',
    );
  });
});
