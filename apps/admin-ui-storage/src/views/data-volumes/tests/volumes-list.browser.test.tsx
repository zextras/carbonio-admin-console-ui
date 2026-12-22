/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  advancedSupportedApiForBrowser,
  createBrowserSoapAPIInterceptor,
  createBrowserZextrasActionInterceptor,
  getQueryClient,
  setupBrowserTest,
  worker,
} from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import React from 'react';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { DATA_VOLUMES } from '../../../constants';
import { VolumesDetailPanel } from '../volumes-list';

const SERVER_NAME = 'mailstore1.test.com';
const SERVER_ID = 'server-1';

const PRIMARIES = [
  {
    id: 1,
    name: 'message1',
    path: '/opt/zextras/store',
    compressed: true,
    threshold: 4096,
    totalSpace: 36846,
    availableSpace: 19308,
    storeType: 'LOCAL',
    isCurrent: true,
    type: 1,
    volumeType: 'primary',
  },
];

const SECONDARIES = [
  {
    id: 3,
    name: 'secondary-vol',
    path: '/opt/zextras/secondary',
    compressed: false,
    threshold: 4096,
    totalSpace: 36846,
    availableSpace: 19308,
    storeType: 'LOCAL',
    isCurrent: false,
    type: 2,
    volumeType: 'secondary',
  },
];

const INDEXES = [
  {
    id: 2,
    name: 'index1',
    path: '/opt/zextras/index',
    compressed: false,
    threshold: 4096,
    totalSpace: 36846,
    availableSpace: 19308,
    storeType: 'LOCAL',
    isCurrent: true,
    type: 10,
    volumeType: 'index',
  },
];

function buildAdvancedVolumesSoapContent(
  primaries: Array<Record<string, unknown>> = PRIMARIES,
  secondaries: Array<Record<string, unknown>> = SECONDARIES,
  indexes: Array<Record<string, unknown>> = INDEXES,
): string {
  return JSON.stringify({
    ok: true,
    response: {
      [SERVER_NAME]: {
        ok: true,
        response: { primaries, secondaries, indexes },
      },
    },
  });
}

function setupAllServersInterceptor(): Promise<unknown> {
  return createBrowserSoapAPIInterceptor('GetAllServers', {
    server: [
      {
        id: SERVER_ID,
        name: SERVER_NAME,
        a: [{ n: 'zimbraServiceHostname', _content: SERVER_NAME }],
      },
    ],
  });
}

function setupGetAllVolumesCE(): void {
  createBrowserSoapAPIInterceptor('GetAllVolumes', {
    volume: [...PRIMARIES, ...INDEXES],
    _jsns: 'urn:zimbraAdmin',
  });
}

function setupGetAllVolumesAdvanced(
  primaries: Array<Record<string, unknown>> = PRIMARIES,
  secondaries: Array<Record<string, unknown>> = SECONDARIES,
  indexes: Array<Record<string, unknown>> = INDEXES,
): void {
  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as any;
      const zextrasBody = body?.Body?.zextras;

      if (zextrasBody?.action === 'getAllVolumes') {
        return HttpResponse.json({
          Body: {
            response: {
              content: buildAdvancedVolumesSoapContent(primaries, secondaries, indexes),
            },
          },
        });
      }
      if (zextrasBody?.action === 'listS3Connector') {
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify({
                ok: true,
                response: { values: [] },
              }),
            },
          },
        });
      }
      return HttpResponse.json({ Body: {} });
    }),
  );
}

function setupEmptyVolumesCE(): void {
  createBrowserSoapAPIInterceptor('GetAllVolumes', {
    volume: [],
    _jsns: 'urn:zimbraAdmin',
  });
}

function setupGetAllVolumesFaultCE(): void {
  worker.use(
    http.post('/service/admin/soap/GetAllVolumesRequest', () =>
      HttpResponse.json({
        Body: {
          Fault: {
            Reason: { Text: 'Service unavailable' },
          },
        },
      }),
    ),
  );
}

function setupEmptyVolumesAdvanced(): void {
  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as any;
      const zextrasBody = body?.Body?.zextras;

      if (zextrasBody?.action === 'getAllVolumes') {
        return HttpResponse.json({
          Body: {
            response: {
              content: buildAdvancedVolumesSoapContent([], [], []),
            },
          },
        });
      }
      if (zextrasBody?.action === 'listS3Connector') {
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify({
                ok: true,
                response: { values: [] },
              }),
            },
          },
        });
      }
      return HttpResponse.json({ Body: {} });
    }),
  );
}

function renderWithContext(): React.ReactElement {
  return (
    <Routes>
      <Route path={`/:server/${DATA_VOLUMES}`} element={<VolumesDetailPanel />} />
    </Routes>
  );
}

describe('VolumesDetailPanel (browser)', () => {
  beforeEach(() => {
    createBrowserZextrasActionInterceptor('listS3Connector', () =>
      HttpResponse.json({
        Body: {
          response: {
            content: JSON.stringify({
              ok: true,
              response: { values: [] },
            }),
          },
        },
      }),
    );
  });

  describe('CE mode', () => {
    beforeEach(async () => {
      await advancedSupportedApiForBrowser.withAdvancedNotSupported();
    });

    describe('Rendering', () => {
      it('should render the title, sections, button and table headers without Secondary or Storage Type', async () => {
        setupAllServersInterceptor();
        setupGetAllVolumesCE();
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
        });
        await expect
          .element(page.getByText(`${SERVER_NAME} Volumes`, { exact: true }))
          .toBeVisible();
        await expect.element(page.getByRole('button', { name: /new volume/i })).toBeVisible();
        await expect.element(page.getByText('Primary', { exact: true }).first()).toBeVisible();
        await expect.element(page.getByText('Indexer', { exact: true }).first()).toBeVisible();
        expect(page.getByText('Secondary', { exact: true }).elements()).toHaveLength(0);
        await expect.element(page.getByText('Name', { exact: true }).first()).toBeInTheDocument();
        await expect.element(page.getByText('Path', { exact: true }).first()).toBeInTheDocument();
        await expect
          .element(page.getByText('Current', { exact: true }).first())
          .toBeInTheDocument();
        await expect
          .element(page.getByText('Compression', { exact: true }).first())
          .toBeInTheDocument();
        await expect.element(page.getByText('1 result', { exact: true }).first()).toBeVisible();
        expect(page.getByText('ID', { exact: true }).elements()).toHaveLength(0);
        expect(page.getByText('Storage type', { exact: true }).elements()).toHaveLength(0);
      });
    });

    describe('Empty state', () => {
      it('should show an empty message and a zero result count when no volumes exist', async () => {
        setupAllServersInterceptor();
        setupEmptyVolumesCE();
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
        });
        await expect.element(page.getByText('No primary volumes', { exact: true })).toBeVisible();
        await expect.element(page.getByText('No indexer volumes', { exact: true })).toBeVisible();
        await expect.element(page.getByText('0 results', { exact: true }).first()).toBeVisible();
        expect(page.getByText('Secondary', { exact: true }).elements()).toHaveLength(0);
      });
    });
  });

  describe('Advanced mode', () => {
    beforeEach(async () => {
      await advancedSupportedApiForBrowser.withAdvancedSupported();
      setupAllServersInterceptor();
      setupEmptyVolumesCE();
    });

    describe('Rendering', () => {
      it('should render Primary, Secondary and Indexer sections with the Storage Type column', async () => {
        setupGetAllVolumesAdvanced();
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
        });
        await expect.element(page.getByText('Primary', { exact: true }).first()).toBeVisible();
        await expect.element(page.getByText('Secondary', { exact: true }).first()).toBeVisible();
        await expect.element(page.getByText('Indexer', { exact: true }).first()).toBeVisible();
        await expect
          .element(page.getByText('Storage type', { exact: true }).first())
          .toBeInTheDocument();
      });
    });

    describe('Empty state', () => {
      it('should show an empty message and a zero result count when no volumes exist in advanced mode', async () => {
        setupEmptyVolumesAdvanced();
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
        });
        await expect.element(page.getByText('No primary volumes', { exact: true })).toBeVisible();
        await expect.element(page.getByText('No secondary volumes', { exact: true })).toBeVisible();
        await expect.element(page.getByText('No indexer volumes', { exact: true })).toBeVisible();
        await expect.element(page.getByText('0 results', { exact: true }).first()).toBeVisible();
      });
    });

    describe('mapAdvancedVolume field mapping', () => {
      beforeEach(() => {
        setupGetAllVolumesFaultCE();
      });

      function createPreSeededQueryClient() {
        const qc = getQueryClient();
        qc.setQueryData(
          ['all-servers'],
          [
            {
              id: SERVER_ID,
              name: SERVER_NAME,
              a: [{ n: 'zimbraServiceHostname', _content: SERVER_NAME }],
            },
          ],
        );
        return qc;
      }

      it('should map primary, secondary and index volumes to their tables', async () => {
        setupGetAllVolumesAdvanced(
          [
            {
              id: 5,
              name: 'primary-s3',
              path: '/opt/zextras/primary-store',
              compressed: true,
              threshold: 2048,
              storeType: 'LOCAL',
              isCurrent: true,
              volumeType: 'primary',
            },
          ],
          [
            {
              id: 6,
              name: 'sec-vol-mapped',
              path: '/opt/zextras/sec-path',
              compressed: false,
              threshold: 4096,
              storeType: 'LOCAL',
              isCurrent: false,
              volumeType: 'secondary',
            },
          ],
          [
            {
              id: 7,
              name: 'idx-vol-mapped',
              path: '/opt/zextras/idx-path',
              compressed: false,
              threshold: 4096,
              storeType: 'LOCAL',
              isCurrent: true,
              volumeType: 'index',
            },
          ],
        );
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
          queryClient: createPreSeededQueryClient(),
        });
        await expect.element(page.getByText('primary-s3', { exact: true })).toBeVisible();
        await expect
          .element(page.getByText('/opt/zextras/primary-store', { exact: true }))
          .toBeVisible();
        await expect.element(page.getByText('sec-vol-mapped', { exact: true })).toBeVisible();
        await expect
          .element(page.getByText('/opt/zextras/sec-path', { exact: true }))
          .toBeVisible();
        await expect.element(page.getByText('idx-vol-mapped', { exact: true })).toBeVisible();
        await expect
          .element(page.getByText('/opt/zextras/idx-path', { exact: true }))
          .toBeVisible();
        await expect.element(page.getByText('1 result', { exact: true }).first()).toBeVisible();
      });

      it('should display isCurrent as Yes or No per volume', async () => {
        setupGetAllVolumesAdvanced([
          {
            id: 1,
            name: 'current-vol',
            path: '/opt/store',
            compressed: true,
            threshold: 4096,
            storeType: 'LOCAL',
            isCurrent: true,
            volumeType: 'primary',
          },
          {
            id: 2,
            name: 'not-current-vol',
            path: '/opt/store2',
            compressed: false,
            threshold: 4096,
            storeType: 'LOCAL',
            isCurrent: false,
            volumeType: 'primary',
          },
        ]);
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
          queryClient: createPreSeededQueryClient(),
        });
        await expect.element(page.getByText('current-vol', { exact: true })).toBeVisible();
        await expect.element(page.getByText('not-current-vol', { exact: true })).toBeVisible();
        await expect.element(page.getByText('Yes', { exact: true }).first()).toBeVisible();
        await expect.element(page.getByText('No', { exact: true }).first()).toBeVisible();
        await expect.element(page.getByText('2 results', { exact: true })).toBeVisible();
      });

      it('should display Local block device and Object storage per storeType, with S3 uuid volumes', async () => {
        setupGetAllVolumesAdvanced([
          {
            id: 1,
            name: 'local-vol',
            path: '/opt/store',
            compressed: false,
            threshold: 4096,
            storeType: 'LOCAL',
            isCurrent: true,
            volumeType: 'primary',
          },
          {
            id: 8,
            name: 'minio-vol',
            compressed: true,
            uuid: '2c371853-3dd4-4826-a071-592963977172',
            useInfrequentAccess: false,
            infrequentAccessThreshold: 65536,
            useIntelligentTiering: false,
            volumePrefix: '',
            centralized: false,
            storeType: 'S3',
            isDrivePrimary: true,
            isCurrent: true,
            volumeType: 'primary',
          },
        ]);
        await setupBrowserTest(renderWithContext(), {
          initialRouterEntry: `/${SERVER_NAME}/data_volumes`,
          queryClient: createPreSeededQueryClient(),
        });
        await expect.element(page.getByText('local-vol', { exact: true })).toBeVisible();
        await expect.element(page.getByText('minio-vol', { exact: true })).toBeVisible();
        await expect
          .element(page.getByText('Local block device', { exact: true }).first())
          .toBeVisible();
        await expect
          .element(page.getByText('Object storage', { exact: true }).first())
          .toBeVisible();
      });
    });
  });
});
