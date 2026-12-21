/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import type { GetServerResponse } from '../../../../types';
import { LOCAL_VALUE, S3 } from '../../../constants';
import { bytesToSize } from '../../utility/utils';

const BYTES_PER_MB = 1024 ** 2;
const UNLIMITED_SPACE_MB = 8796093022207;

function isUnlimitedSpace(spaceInMB: number): boolean {
  return spaceInMB >= UNLIMITED_SPACE_MB;
}

function formatMB(spaceInMB: number): string {
  return spaceInMB === 0 ? '0 GB' : bytesToSize(spaceInMB * BYTES_PER_MB);
}

export function formatSpaceUsage(
  spaceInMB: number | undefined,
  totalSpaceInMB: number | undefined,
  notApplicableLabel: string,
): string | undefined {
  if (spaceInMB === undefined) return undefined;
  if (spaceInMB === 0 && totalSpaceInMB === 0) return undefined;
  if (isUnlimitedSpace(spaceInMB)) return notApplicableLabel;
  if (!totalSpaceInMB) return formatMB(spaceInMB);
  const usedSpaceInMB = Math.max(totalSpaceInMB - spaceInMB, 0);
  return `${formatMB(usedSpaceInMB)} / ${formatMB(totalSpaceInMB)}`;
}

export function getBackupSpaceTooltip({
  attributes,
  properties,
}: GetServerResponse): string | undefined {
  const spaceInMB = properties?.available_space_for_blobs;
  const store = attributes?.backupArchivingStore?.value;
  if (spaceInMB === undefined) return undefined;
  if (store?.storeType?.startsWith(LOCAL_VALUE) && store.volumeRootPath) {
    return store.volumeRootPath;
  }
  if (isUnlimitedSpace(spaceInMB) || store?.storeType === S3) return store?.storeType;
  return attributes?.ZxBackup_DestPath?.value;
}
