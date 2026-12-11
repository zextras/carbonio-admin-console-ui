/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useRef, useState } from 'react';

import type { S3ConnectorRow } from '../../../types';
import { testS3Connector } from '../../services/s3-connector-service';
import type { CheckResult } from './parts/verify/verify-error';
import { VerifyError } from './parts/verify/verify-error';
import { VerifyProgress } from './parts/verify/verify-progress';
import { VerifySuccess } from './parts/verify/verify-success';
import { buildTestS3ConnectorRequest } from './s3-connector-list-utils';

export type SavedConnectorTestRun = {
  id: number;
  pending: boolean;
  showResult: boolean;
  ok: boolean;
  checkDetails?: CheckResult;
};

type SavedConnectorTestResult = {
  ok: boolean;
  checkDetails?: CheckResult;
};

export async function runSavedConnectorTest(
  connector: S3ConnectorRow,
): Promise<SavedConnectorTestResult> {
  try {
    const response = await testS3Connector(buildTestS3ConnectorRequest(connector));
    if (response?.ok) {
      return { ok: true };
    }
    const checkDetails =
      typeof response?.error === 'string'
        ? undefined
        : (response?.error?.details as CheckResult | undefined);
    return { ok: false, checkDetails };
  } catch {
    return { ok: false };
  }
}

export function useSavedConnectorTest() {
  const nextId = useRef(0);
  const [run, setRun] = useState<SavedConnectorTestRun | null>(null);

  async function start(connector: S3ConnectorRow): Promise<void> {
    nextId.current += 1;
    const id = nextId.current;
    setRun({ id, pending: true, showResult: false, ok: false });
    const result = await runSavedConnectorTest(connector);
    setRun((current) => {
      if (current?.id !== id) {
        return current;
      }
      return { ...current, pending: false, ok: result.ok, checkDetails: result.checkDetails };
    });
  }

  function completeProgress(): void {
    setRun((current) => (current ? { ...current, showResult: true } : current));
  }

  function close(): void {
    setRun(null);
  }

  return { run, start, completeProgress, close };
}

type SavedConnectorTestOverlayProps = {
  run: SavedConnectorTestRun;
  onProgressComplete: () => void;
  onClose: () => void;
};

export const SavedConnectorTestOverlay = ({
  run,
  onProgressComplete,
  onClose,
}: SavedConnectorTestOverlayProps) => {
  if (run.showResult && run.ok) {
    return <VerifySuccess variant="verified" onComplete={onClose} />;
  }
  if (run.showResult) {
    return <VerifyError checkDetails={run.checkDetails} onClose={onClose} onRetry={onClose} />;
  }
  return (
    <VerifyProgress isPending={run.pending} isTestConnection onComplete={onProgressComplete} />
  );
};
