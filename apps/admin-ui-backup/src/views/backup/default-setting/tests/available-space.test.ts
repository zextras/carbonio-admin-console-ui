/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import type { BackupArchivingStore, GetServerResponse } from '../../../../../types';
import { formatSpaceUsage, getBackupSpaceTooltip } from '../available-space';

describe('formatSpaceUsage', () => {
  it.each([
    [512, 1024, '512.0 MB / 1.0 GB'],
    [512000, 1024000, '500.0 GB / 1000.0 GB'],
    [1024 ** 2, 2 * 1024 ** 2, '1.0 TB / 2.0 TB'],
    [1024 ** 3, 2 * 1024 ** 3, '1.0 PB / 2.0 PB'],
    [1024 ** 4, 2 * 1024 ** 4, '1.0 EB / 2.0 EB'],
  ])('should format %s MB free of %s MB as %s', (spaceInMB, totalSpaceInMB, expected) => {
    expect(formatSpaceUsage(spaceInMB, totalSpaceInMB, 'N/A')).toBe(expected);
  });

  it('should return the label when space is unlimited', () => {
    expect(formatSpaceUsage(8796093022207, 8796093022207, 'N/A')).toBe('N/A');
  });

  it('should show used space equal to total when the disk is full', () => {
    expect(formatSpaceUsage(0, 1024, 'N/A')).toBe('1.0 GB / 1.0 GB');
  });

  it('should show "0 GB" used when the disk is empty', () => {
    expect(formatSpaceUsage(1024, 1024, 'N/A')).toBe('0 GB / 1.0 GB');
  });

  it('should show only the available space when the total is not sent', () => {
    expect(formatSpaceUsage(512000, undefined, 'N/A')).toBe('500.0 GB');
  });

  it('should return "0 GB" when space is 0 and the total is not sent', () => {
    expect(formatSpaceUsage(0, undefined, 'N/A')).toBe('0 GB');
  });

  it('should return undefined when both space and total are 0', () => {
    expect(formatSpaceUsage(0, 0, 'N/A')).toBeUndefined();
  });

  it('should return undefined when space is missing', () => {
    expect(formatSpaceUsage(undefined, 1024, 'N/A')).toBeUndefined();
  });
});

function buildBackupServer(
  availableSpaceForBlobs: number | undefined,
  store: BackupArchivingStore,
): GetServerResponse {
  return {
    attributes: {
      ZxBackup_DestPath: { value: '/opt/zextras/backup' },
      backupArchivingStore: { value: store },
    },
    properties: { available_space_for_blobs: availableSpaceForBlobs },
  };
}

describe('getBackupSpaceTooltip', () => {
  it('should return the local path when there is no external volume', () => {
    expect(getBackupSpaceTooltip(buildBackupServer(5120, {}))).toBe('/opt/zextras/backup');
  });

  it('should return the mountpoint when the external volume is local', () => {
    const server = buildBackupServer(5120, { storeType: 'LOCAL', volumeRootPath: '/mnt/backup' });
    expect(getBackupSpaceTooltip(server)).toBe('/mnt/backup');
  });

  it('should return the store type when space is unlimited', () => {
    expect(getBackupSpaceTooltip(buildBackupServer(8796093022207, { storeType: 'S3' }))).toBe('S3');
  });

  it('should return undefined when space is unlimited and store type is missing', () => {
    expect(getBackupSpaceTooltip(buildBackupServer(8796093022207, {}))).toBeUndefined();
  });

  it('should return the store type when an S3 store reports 0 space', () => {
    expect(getBackupSpaceTooltip(buildBackupServer(0, { storeType: 'S3' }))).toBe('S3');
  });

  it('should return the local path when the disk is full', () => {
    expect(getBackupSpaceTooltip(buildBackupServer(0, {}))).toBe('/opt/zextras/backup');
  });

  it('should return the mountpoint when a local external volume reports unlimited space', () => {
    const server = buildBackupServer(8796093022207, {
      storeType: 'LOCAL',
      volumeRootPath: '/mnt/backup',
    });
    expect(getBackupSpaceTooltip(server)).toBe('/mnt/backup');
  });

  it('should return the store type when a remote store has a volume root path', () => {
    const server = buildBackupServer(8796093022207, {
      storeType: 'S3',
      volumeRootPath: '/ignored',
    });
    expect(getBackupSpaceTooltip(server)).toBe('S3');
  });

  it('should return undefined when the value is missing', () => {
    expect(getBackupSpaceTooltip(buildBackupServer(undefined, {}))).toBeUndefined();
  });
});
