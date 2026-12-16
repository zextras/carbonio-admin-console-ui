/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { setupBrowserTest, worker } from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { S3ConnectorListPanel } from '../s3-connector-list-panel';

type BucketEntry = {
  label: string;
  bucketName: string;
  storeType: string;
  uuid: string;
  notes: string;
  accessKey?: string;
  secret?: string;
  region?: string;
  url?: string;
  prefix?: string;
  usage?: string;
};

function buildBucket(overrides: Partial<BucketEntry> = {}): BucketEntry {
  return {
    label: 'My S3 Bucket',
    bucketName: 'my-s3-bucket',
    storeType: 'S3',
    uuid: 'bucket-uuid-1',
    notes: 'Test bucket notes',
    accessKey: 'TESTACCESSKEY',
    secret: 'TESTSECRETKEY',
    region: 'US_EAST_1',
    ...overrides,
  };
}

const BUCKETS: Array<BucketEntry> = [
  buildBucket({
    label: 'Production S3',
    bucketName: 'prod-bucket',
    storeType: 'S3',
    uuid: 'bucket-1',
    notes: 'Production bucket',
  }),
  buildBucket({
    label: 'Backup Ceph',
    bucketName: 'backup-ceph-bucket',
    storeType: 'CEPH',
    uuid: 'bucket-2',
    notes: 'Backup storage',
  }),
  buildBucket({
    label: 'Archive Custom',
    bucketName: 'archive-custom',
    storeType: 'Custom_S3',
    uuid: 'bucket-3',
    notes: 'Archive bucket',
  }),
];

function setupListS3ConnectorInterceptor(buckets: Array<BucketEntry> = BUCKETS): void {
  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as any;
      const zextrasBody = body?.Body?.zextras;

      if (zextrasBody?.action === 'listS3Connector') {
        const values = buckets.map((bucket) => ({
          ...bucket,
          id: bucket.uuid,
        }));
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify({
                ok: true,
                response: { values },
              }),
            },
          },
        });
      }

      return HttpResponse.json({ Body: {} });
    }),
  );
}

function setupDeleteFlowInterceptors(options?: {
  buckets?: Array<BucketEntry>;
  deleteResponse?: Record<string, unknown>;
}): {
  getListCalls: () => number;
  getDeleteCalls: () => number;
} {
  let listCalls = 0;
  let deleteCalls = 0;

  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as any;
      const zextrasBody = body?.Body?.zextras;

      if (zextrasBody?.action === 'listS3Connector') {
        listCalls += 1;
        const values = (options?.buckets ?? BUCKETS).map((bucket) => ({
          ...bucket,
          id: bucket.uuid,
        }));
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify({
                ok: true,
                response: { values },
              }),
            },
          },
        });
      }

      if (zextrasBody?.action === 'deleteS3Connector') {
        deleteCalls += 1;
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify(options?.deleteResponse ?? { ok: true, response: {} }),
            },
          },
        });
      }

      if (zextrasBody?.action === 'listS3Regions') {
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

  return {
    getListCalls: () => listCalls,
    getDeleteCalls: () => deleteCalls,
  };
}

function buildManyBuckets(count: number): Array<BucketEntry> {
  return Array.from({ length: count }, (_, index) =>
    buildBucket({
      label: `Connector ${index + 1}`,
      bucketName: `bucket-${index + 1}`,
      uuid: `bucket-${index + 1}`,
    }),
  );
}

function outerFrame(table: HTMLElement): HTMLElement {
  let node = table.parentElement;
  while (node) {
    const style = getComputedStyle(node);
    const framed =
      style.borderTopWidth === '1px' &&
      style.borderRightWidth === '1px' &&
      style.borderBottomWidth === '1px' &&
      style.borderLeftWidth === '1px' &&
      style.borderTopStyle === 'solid';
    if (framed) {
      return node;
    }
    node = node.parentElement;
  }
  throw new Error('DataTable frame not found');
}

function menuItemIconMatchesText(item: HTMLElement): boolean {
  const label = item.querySelector('span');
  const svg = item.querySelector('ds-icon')?.shadowRoot?.querySelector('svg');
  if (!label || !svg) {
    return false;
  }
  return getComputedStyle(svg).color === getComputedStyle(label).color;
}

function setupListErrorInterceptor(): void {
  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as any;
      const zextrasBody = body?.Body?.zextras;

      if (zextrasBody?.action === 'listS3Connector') {
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify({
                ok: false,
                error: 'Failed to list S3 connectors',
              }),
            },
          },
        });
      }

      if (zextrasBody?.action === 'listS3Regions') {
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

describe('S3ConnectorDetailPanel (browser)', () => {
  describe('Rendering', () => {
    it('should render the S3 connectors title', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByText('S3 connectors', { exact: true })).toBeVisible();
    });

    it('should render the CREATE A NEW S3 button', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByRole('button', { name: /create a new s3/i })).toBeVisible();
    });

    it('should render the search input', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect
        .element(page.getByRole('searchbox', { name: 'Search for a connector or bucket' }))
        .toBeInTheDocument();
    });

    it('keeps the outer border on the right and under the pagination', async () => {
      setupListS3ConnectorInterceptor(buildManyBuckets(11));
      await setupBrowserTest(
        <div style={{ display: 'flex', height: 480, overflow: 'hidden' }}>
          <S3ConnectorListPanel />
        </div>,
      );

      const pagination = page.getByRole('navigation', { name: 'Table pagination' });
      await expect.element(pagination).toBeVisible();

      const table = (await page.getByRole('table').element()) as HTMLElement;
      const frame = outerFrame(table);
      const host = frame.parentElement;
      if (!host) {
        throw new Error('table host missing');
      }

      const frameBox = frame.getBoundingClientRect();
      const hostBox = host.getBoundingClientRect();
      expect(frameBox.right).toBeLessThanOrEqual(hostBox.right + 0.5);
      expect(frameBox.bottom).toBeLessThanOrEqual(hostBox.bottom + 0.5);

      const paginationBox = ((await pagination.element()) as HTMLElement).getBoundingClientRect();
      expect(paginationBox.bottom).toBeLessThan(frameBox.bottom);
    });
  });

  describe('Table headers', () => {
    it.each(['ID', 'Descriptive name', 'Bucket name'])(
      'should render the %s column header',
      async (header) => {
        setupListS3ConnectorInterceptor();
        await setupBrowserTest(<S3ConnectorListPanel />);
        await expect.element(page.getByText(header, { exact: true })).toBeInTheDocument();
      },
    );
  });

  describe('Bucket list with data', () => {
    it('should display bucket labels', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByText('Production S3')).toBeInTheDocument();
      await expect.element(page.getByText('Backup Ceph')).toBeInTheDocument();
      await expect.element(page.getByText('Archive Custom')).toBeInTheDocument();
    });

    it('should display bucket names', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByText('prod-bucket')).toBeInTheDocument();
      await expect.element(page.getByText('backup-ceph-bucket')).toBeInTheDocument();
      await expect.element(page.getByText('archive-custom')).toBeInTheDocument();
    });

    it('should open the edit panel when a bucket row is clicked', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);

      await page.getByText('Production S3', { exact: true }).click();

      await expect.element(page.getByText('S3 details', { exact: true })).toBeVisible();
    });

    it('should display bucket IDs', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByText('bucket-1', { exact: true })).toBeInTheDocument();
      await expect.element(page.getByText('bucket-2', { exact: true })).toBeInTheDocument();
      await expect.element(page.getByText('bucket-3', { exact: true })).toBeInTheDocument();
    });

    it('should filter the bucket list and restore it when the filter is cleared', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);

      const filterInput = page.getByRole('searchbox', {
        name: 'Search for a connector or bucket',
      });

      await filterInput.fill('prod');

      await expect.element(page.getByText('Production S3', { exact: true })).toBeVisible();
      expect(page.getByText('Backup Ceph', { exact: true }).elements()).toHaveLength(0);
      expect(page.getByText('Archive Custom', { exact: true }).elements()).toHaveLength(0);

      await page.getByRole('button', { name: 'Clear search' }).click();

      await expect.element(page.getByText('Backup Ceph', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Archive Custom', { exact: true })).toBeVisible();
    });
  });

  describe('Empty state', () => {
    it('should show empty state message when no buckets exist', async () => {
      setupListS3ConnectorInterceptor([]);
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByText('This list is empty.')).toBeInTheDocument();
    });

    it('should show the CREATE instruction in empty state', async () => {
      setupListS3ConnectorInterceptor([]);
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect
        .element(page.getByText('Create a connector with the CREATE A NEW S3 button.'))
        .toBeInTheDocument();
    });

    it('should keep search enabled when the bucket list is empty', async () => {
      setupListS3ConnectorInterceptor([]);
      await setupBrowserTest(<S3ConnectorListPanel />);
      await expect.element(page.getByText('This list is empty.')).toBeInTheDocument();
      const filterInput = page.getByRole('searchbox', {
        name: 'Search for a connector or bucket',
      });
      await expect.element(filterInput).toBeEnabled();
    });
  });

  describe('Row menu', () => {
    it('should open details from View details', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);

      await page.getByRole('button', { name: 'Actions for Production S3' }).click();
      await page.getByRole('menuitem', { name: 'View details' }).click();

      await expect.element(page.getByText('S3 details', { exact: true })).toBeVisible();
    });

    it('should open the delete confirm modal from the row menu', async () => {
      setupListS3ConnectorInterceptor();
      await setupBrowserTest(<S3ConnectorListPanel />);

      await page.getByRole('button', { name: 'Actions for Production S3' }).click();
      const deleteItem = page.getByRole('menuitem', { name: 'Delete connector' });
      await expect.element(deleteItem).toBeVisible();
      await expect
        .poll(() => menuItemIconMatchesText((deleteItem.element() as HTMLElement)))
        .toBe(true);
      await deleteItem.click();

      await expect.element(page.getByText('Delete connectors', { exact: true })).toBeVisible();
    });

    it('should disable Delete connector when the connector is in use', async () => {
      setupListS3ConnectorInterceptor([
        buildBucket({
          label: 'Busy connector',
          bucketName: 'busy-bucket',
          uuid: 'busy-1',
          usage: 'in-use',
        }),
      ]);
      await setupBrowserTest(<S3ConnectorListPanel />);

      await page.getByRole('button', { name: 'Actions for Busy connector' }).click();
      const deleteItem = page.getByRole('menuitem', { name: 'Delete connector' });
      await expect.element(deleteItem).toBeDisabled();
      await expect
        .poll(() => menuItemIconMatchesText(deleteItem.element() as HTMLElement))
        .toBe(true);
    });
  });
});

describe('Delete connector flow (browser)', () => {
  it('should delete connector successfully and show success snackbar', async () => {
    const interceptors = setupDeleteFlowInterceptors();
    await setupBrowserTest(<S3ConnectorListPanel />);

    await page.getByText('Production S3', { exact: true }).click();
    await expect.element(page.getByText('S3 details', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: /delete connector/i }).click();

    await page
      .getByRole('checkbox', { name: /i am sure i want to delete this connector/i })
      .click();

    await page.getByRole('button', { name: /proceed with deletion/i }).click();

    await expect.element(page.getByText('The prod-bucket has been removed')).toBeVisible();

    await vi.waitFor(
      () => {
        expect(interceptors.getListCalls()).toBeGreaterThanOrEqual(2);
      },
      { timeout: 5000 },
    );
  });

  it('should show error snackbar when delete returns failure', async () => {
    setupDeleteFlowInterceptors({
      deleteResponse: { ok: false, error: { message: 'Delete denied' } },
    });
    await setupBrowserTest(<S3ConnectorListPanel />);

    await page.getByText('Production S3', { exact: true }).click();
    await expect.element(page.getByText('S3 details', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: /delete connector/i }).click();

    await page
      .getByRole('checkbox', { name: /i am sure i want to delete this connector/i })
      .click();

    await page.getByRole('button', { name: /proceed with deletion/i }).click();

    await expect.element(page.getByText('Delete denied')).toBeVisible();
  });
});

describe('Loading state (browser)', () => {
  it('should show the table loading state while connectors load', async () => {
    worker.use(
      http.post('/service/admin/soap/zextras', async ({ request }) => {
        const body = (await request.json()) as any;
        const zextrasBody = body?.Body?.zextras;

        if (zextrasBody?.action === 'listS3Connector') {
          await new Promise((resolve) => setTimeout(resolve, 5000));
          return HttpResponse.json({
            Body: {
              response: {
                content: JSON.stringify({ ok: true, response: { values: [] } }),
              },
            },
          });
        }

        return HttpResponse.json({ Body: {} });
      }),
    );
    await setupBrowserTest(<S3ConnectorListPanel />);

    await expect.element(page.getByText('S3 connectors', { exact: true })).toBeVisible();
    await vi.waitFor(
      () => {
        expect(document.querySelector('tbody[aria-busy="true"]')).not.toBeNull();
      },
      { timeout: 3000 },
    );
  });
});

describe('Error state (browser)', () => {
  it('should show error banner when list call fails', async () => {
    setupListErrorInterceptor();
    await setupBrowserTest(<S3ConnectorListPanel />);

    await expect
      .element(page.getByText(/failed to load s3 connectors/i))
      .toBeInTheDocument();
  });
});
