/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { S3ConnectorRow } from '../../../../types';
import { testS3Connector } from '../../../services/s3-connector-service';
import { runSavedConnectorTest } from '../s3-connector-list-connection-test';

vi.mock('../../../services/s3-connector-service', () => ({
  testS3Connector: vi.fn(),
}));

const connector = {
  uuid: 'id-a',
  id: 'id-a',
  label: 'Alpha',
  bucketName: 'alpha-bucket',
  region: 'eu',
  url: 'https://s3.example',
  accessKey: 'key',
  prefix: '',
  insecureHttps: 'false',
  notes: '',
  storeType: 'S3',
  'usage in external backup': '',
  'usage in powerstore volumes': '',
  'usage in powerstore volume': '',
  usage: '',
} as S3ConnectorRow;

const mockedTestS3Connector = vi.mocked(testS3Connector);

describe('runSavedConnectorTest', () => {
  beforeEach(() => {
    mockedTestS3Connector.mockReset();
  });

  it('returns ok when the saved connector verifies', async () => {
    mockedTestS3Connector.mockResolvedValue({ ok: true });

    await expect(runSavedConnectorTest(connector)).resolves.toEqual({ ok: true });
    expect(mockedTestS3Connector).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'testS3Connector', uuid: 'id-a' }),
    );
    expect(mockedTestS3Connector.mock.calls[0]?.[0]).not.toHaveProperty('secret');
  });

  it('returns check details when verification fails', async () => {
    mockedTestS3Connector.mockResolvedValue({
      ok: false,
      error: { message: 'no', details: { connectionOk: 'false' } },
    });

    await expect(runSavedConnectorTest(connector)).resolves.toEqual({
      ok: false,
      checkDetails: { connectionOk: 'false' },
    });
  });

  it('returns a failed result when the request throws', async () => {
    mockedTestS3Connector.mockRejectedValue(new Error('offline'));

    await expect(runSavedConnectorTest(connector)).resolves.toEqual({ ok: false });
  });
});
