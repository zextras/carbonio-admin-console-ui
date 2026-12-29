/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import type { Volume } from '../../../../types';
import { VolumeDataTable } from '../volume-data-table';

const LOCAL_VOLUME: Volume = {
  id: 1,
  name: 'index-local',
  path: '/opt/zextras/index',
  storeType: 'LOCAL',
  isCurrent: true,
};

const S3_VOLUME: Volume = {
  id: 2,
  name: 'index-s3',
  rootpath: '/s3/index-root',
  storeType: 'S3',
  isCurrent: false,
};

function renderTable({
  volumes,
  isAdvanced,
  onOpen = vi.fn(),
}: {
  volumes: Array<Volume>;
  isAdvanced: boolean;
  onOpen?: (volume: Volume) => void;
}) {
  return setupBrowserTest(
    <VolumeDataTable
      label="Indexer"
      emptyTitle="No indexer volumes"
      volumes={volumes}
      isAdvanced={isAdvanced}
      includeCompression={false}
      isPending={false}
      isError={false}
      onRetry={vi.fn()}
      onOpen={onOpen}
    />,
  );
}

describe('VolumeDataTable indexer (browser)', () => {
  describe('CE mode (isAdvanced=false)', () => {
    it('should render the empty-state message and a zero result count when there are no volumes', async () => {
      await renderTable({ volumes: [], isAdvanced: false });
      await expect.element(page.getByText('No indexer volumes', { exact: true })).toBeVisible();
      await expect.element(page.getByText('0 results', { exact: true })).toBeVisible();
    });

    it('should render the volume name, local path, and Yes for a current local volume', async () => {
      await renderTable({ volumes: [LOCAL_VOLUME], isAdvanced: false });
      await expect.element(page.getByText('index-local', { exact: true })).toBeVisible();
      await expect.element(page.getByText('/opt/zextras/index', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Yes', { exact: true })).toBeVisible();
      await expect.element(page.getByText('1 result', { exact: true })).toBeVisible();
    });

    it('should display No when the volume is not current', async () => {
      await renderTable({
        volumes: [{ ...LOCAL_VOLUME, isCurrent: false }],
        isAdvanced: false,
      });
      await expect.element(page.getByText('No', { exact: true })).toBeVisible();
    });

    it('should not render Storage type or Compression in CE mode', async () => {
      await renderTable({ volumes: [LOCAL_VOLUME], isAdvanced: false });
      expect(page.getByText('Storage type', { exact: true }).elements()).toHaveLength(0);
      expect(page.getByText('Compression', { exact: true }).elements()).toHaveLength(0);
    });

    it('should open the clicked row volume by id', async () => {
      const onOpen = vi.fn();
      await renderTable({
        volumes: [LOCAL_VOLUME, { ...LOCAL_VOLUME, id: 2, name: 'second' }],
        isAdvanced: false,
        onOpen,
      });
      await page.getByText('second', { exact: true }).click();
      expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 2, name: 'second' }));
    });

    it('should open the volume from the row menu by id', async () => {
      const onOpen = vi.fn();
      await renderTable({ volumes: [LOCAL_VOLUME], isAdvanced: false, onOpen });
      await page.getByRole('button', { name: 'Actions for index-local' }).click();
      await page.getByRole('menuitem', { name: 'View details' }).click();
      expect(onOpen).toHaveBeenCalledWith(expect.objectContaining({ id: 1, name: 'index-local' }));
    });
  });

  describe('Advanced mode (isAdvanced=true)', () => {
    it('should render the Storage type column without Compression', async () => {
      await renderTable({ volumes: [LOCAL_VOLUME], isAdvanced: true });
      await expect.element(page.getByText('Storage type', { exact: true })).toBeVisible();
      expect(page.getByText('Compression', { exact: true }).elements()).toHaveLength(0);
    });

    it('should display Local block device for a local volume', async () => {
      await renderTable({ volumes: [LOCAL_VOLUME], isAdvanced: true });
      await expect.element(page.getByText('Local block device', { exact: true })).toBeVisible();
    });

    it('should display Object storage and the root path for an S3 volume', async () => {
      await renderTable({ volumes: [S3_VOLUME], isAdvanced: true });
      await expect.element(page.getByText('Object storage', { exact: true })).toBeVisible();
      await expect.element(page.getByText('/s3/index-root', { exact: true })).toBeVisible();
    });

    it('should render a volume that has no id', async () => {
      await renderTable({
        volumes: [{ ...LOCAL_VOLUME, id: undefined }],
        isAdvanced: true,
      });
      await expect.element(page.getByText('index-local', { exact: true })).toBeVisible();
      expect(page.getByText('No indexer volumes', { exact: true }).elements()).toHaveLength(0);
    });
  });
});
