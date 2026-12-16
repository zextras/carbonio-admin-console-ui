/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { S3ConnectorMutationResponse, S3ConnectorRow } from '../../../../types';
import { testS3Connector } from '../../../services/s3-connector-service';
import {
  runSavedConnectorTest,
  SavedConnectorTestOverlay,
  useSavedConnectorTest,
} from '../s3-connector-list-connection-test';

vi.mock('../../../services/s3-connector-service', () => ({
  testS3Connector: vi.fn(),
}));

vi.mock('../parts/verify/verify-success', () => ({
  VerifySuccess: ({ onComplete }: { onComplete: () => void }) => (
    <button type="button" onClick={onComplete}>
      verified
    </button>
  ),
}));

vi.mock('../parts/verify/verify-error', () => ({
  VerifyError: ({
    checkDetails,
    onClose,
    onRetry,
  }: {
    checkDetails?: { connectionOk?: string };
    onClose: () => void;
    onRetry: () => void;
  }) => (
    <div>
      <span>{checkDetails?.connectionOk}</span>
      <button type="button" onClick={onClose}>
        close error
      </button>
      <button type="button" onClick={onRetry}>
        retry
      </button>
    </div>
  ),
}));

vi.mock('../parts/verify/verify-progress', () => ({
  VerifyProgress: ({
    isPending,
    onComplete,
  }: {
    isPending: boolean;
    onComplete: () => void;
  }) => (
    <button type="button" onClick={onComplete}>
      {isPending ? 'progress pending' : 'progress done'}
    </button>
  ),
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

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let resolve: (value: T) => void = () => undefined;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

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

  it('drops a string error payload', async () => {
    mockedTestS3Connector.mockResolvedValue({ ok: false, error: 'nope' });

    await expect(runSavedConnectorTest(connector)).resolves.toEqual({
      ok: false,
      checkDetails: undefined,
    });
  });

  it('returns a failed result when the request throws', async () => {
    mockedTestS3Connector.mockRejectedValue(new Error('offline'));

    await expect(runSavedConnectorTest(connector)).resolves.toEqual({ ok: false });
  });
});

describe('useSavedConnectorTest', () => {
  beforeEach(() => {
    mockedTestS3Connector.mockReset();
  });

  it('stores the result, reveals it, and then closes', async () => {
    mockedTestS3Connector.mockResolvedValue({
      ok: false,
      error: { details: { connectionOk: 'false' } },
    });
    const { result } = renderHook(() => useSavedConnectorTest());

    await act(async () => {
      await result.current.start(connector);
    });
    expect(result.current.run).toMatchObject({
      id: 1,
      pending: false,
      showResult: false,
      ok: false,
      checkDetails: { connectionOk: 'false' },
    });

    act(() => {
      result.current.completeProgress();
    });
    expect(result.current.run?.showResult).toBe(true);

    act(() => {
      result.current.close();
    });
    expect(result.current.run).toBeNull();
  });

  it('ignores a result that arrives after the run is closed', async () => {
    const pending = deferred<S3ConnectorMutationResponse>();
    mockedTestS3Connector.mockImplementationOnce(() => pending.promise);
    const { result } = renderHook(() => useSavedConnectorTest());

    let started = Promise.resolve();
    await act(async () => {
      started = result.current.start(connector);
    });
    expect(result.current.run).toMatchObject({ id: 1, pending: true });

    await act(async () => {
      result.current.close();
      pending.resolve({ ok: true });
      await started;
    });
    expect(result.current.run).toBeNull();
  });

  it('keeps the newer test when an older request finishes first', async () => {
    const first = deferred<S3ConnectorMutationResponse>();
    const second = deferred<S3ConnectorMutationResponse>();
    mockedTestS3Connector
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);
    const { result } = renderHook(() => useSavedConnectorTest());

    let firstRun = Promise.resolve();
    let secondRun = Promise.resolve();
    await act(async () => {
      firstRun = result.current.start(connector);
    });
    await act(async () => {
      secondRun = result.current.start(connector);
    });
    expect(result.current.run).toMatchObject({ id: 2, pending: true });

    await act(async () => {
      first.resolve({ ok: false });
      await firstRun;
    });
    expect(result.current.run).toMatchObject({ id: 2, pending: true, ok: false });

    await act(async () => {
      second.resolve({ ok: true });
      await secondRun;
    });
    expect(result.current.run).toMatchObject({ id: 2, pending: false, ok: true });
  });

  it('does nothing when progress completes with no run', () => {
    const { result } = renderHook(() => useSavedConnectorTest());

    act(() => {
      result.current.completeProgress();
    });

    expect(result.current.run).toBeNull();
  });
});

describe('SavedConnectorTestOverlay', () => {
  it('shows progress while the test is running', () => {
    const onProgressComplete = vi.fn();
    render(
      <SavedConnectorTestOverlay
        run={{ id: 1, pending: true, showResult: false, ok: false }}
        onProgressComplete={onProgressComplete}
        onClose={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'progress pending' }));
    expect(onProgressComplete).toHaveBeenCalledTimes(1);
  });

  it('shows success once a passing test is revealed', () => {
    const onClose = vi.fn();
    render(
      <SavedConnectorTestOverlay
        run={{ id: 1, pending: false, showResult: true, ok: true }}
        onProgressComplete={vi.fn()}
        onClose={onClose}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'verified' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows the error state and closes from either action', () => {
    const onClose = vi.fn();
    render(
      <SavedConnectorTestOverlay
        run={{
          id: 1,
          pending: false,
          showResult: true,
          ok: false,
          checkDetails: { connectionOk: 'false' },
        }}
        onProgressComplete={vi.fn()}
        onClose={onClose}
      />,
    );

    expect(screen.getByText('false')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'close error' }));
    fireEvent.click(screen.getByRole('button', { name: 'retry' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
