/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

vi.mock('@zextras/ui-shared', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@zextras/ui-shared')>();
  return { ...actual, replaceHistory: vi.fn() };
});

import { replaceHistory } from '@zextras/ui-shared';
import {
  advancedSupportedApiForBrowser,
  createBrowserSoapAPIInterceptor,
  delayedBrowserZextrasActionInterceptor,
  delayedSoapApiForBrowser,
  setupBrowserTest,
  worker,
} from 'admin-ui-test-utils';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { DATA_VOLUMES } from '../../../../constants';
import { ServerListPanel } from '../../../servers-list/server-list-panel';

const mockedReplaceHistory = vi.mocked(replaceHistory);

async function setupServerListPanel(): Promise<void> {
  await setupBrowserTest(
    <div style={{ height: '800px', width: '100%', minWidth: 0 }}>
      <ServerListPanel />
    </div>,
  );
}

type MailstoreServer = {
  id: string;
  name: string;
  a: Array<{ n: string; _content: string }>;
};

type PowerstoreStatus = {
  hsmScheduled?: boolean;
  indexerRunning?: boolean;
  primaries?: Array<string>;
  secondaries?: Array<string>;
  indexes?: Array<string>;
  omitVolumes?: boolean;
};

const SERVERS: Array<MailstoreServer> = [
  {
    id: 'server-1',
    name: 'mailstore1.test.com',
    a: [
      { n: 'zimbraServiceHostname', _content: 'mailstore1.test.com' },
      { n: 'description', _content: 'Primary mailstore' },
    ],
  },
  {
    id: 'server-2',
    name: 'mailstore2.test.com',
    a: [
      { n: 'zimbraServiceHostname', _content: 'mailstore2.test.com' },
      { n: 'description', _content: 'Secondary mailstore' },
    ],
  },
];

function buildServer(index: number, options: { description?: string } = {}): MailstoreServer {
  const name = `mailstore${String(index).padStart(2, '0')}.test.com`;
  const attributes: Array<{ n: string; _content: string }> = [
    { n: 'zimbraServiceHostname', _content: name },
  ];
  if (options.description !== undefined) {
    attributes.push({ n: 'description', _content: options.description });
  }
  return {
    id: `server-${index}`,
    name,
    a: attributes,
  };
}

function setupGetAllServersInterceptor(
  servers: Array<MailstoreServer> = SERVERS,
): Promise<unknown> {
  return createBrowserSoapAPIInterceptor('GetAllServers', {
    server: servers,
  });
}

function setupZextrasInterceptor(
  serverNames: Array<string> = SERVERS.map((server) => server.name),
  statusByName: Record<string, PowerstoreStatus> = {},
): void {
  const responseObj: Record<
    string,
    { response: { primaries: Array<string>; secondaries: Array<string>; indexes: Array<string> } }
  > = {};
  for (const name of serverNames) {
    const status = statusByName[name] ?? {};
    if (status.omitVolumes) {
      continue;
    }
    responseObj[name] = {
      response: {
        primaries: status.primaries ?? ['vol1'],
        secondaries: status.secondaries ?? ['vol2'],
        indexes: status.indexes ?? ['idx1'],
      },
    };
  }

  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as {
        Body?: { zextras?: { action?: string } };
      };
      const zextrasBody = body?.Body?.zextras;
      if (zextrasBody?.action === 'getAllVolumes') {
        return HttpResponse.json({
          Body: {
            response: {
              content: JSON.stringify({
                ok: true,
                response: responseObj,
              }),
            },
          },
        });
      }
      return HttpResponse.json({ Body: {} });
    }),
    http.get('/service/extension/zextras_admin/core/getAllServers', () =>
      HttpResponse.json({
        servers: serverNames.map((name) => {
          const status = statusByName[name] ?? {};
          return {
            [name]: {
              name,
              ZxPowerstore: {
                services: {
                  'indexer-manager': { running: status.indexerRunning ?? true },
                },
                attributes: {
                  powerstoreMoveScheduler: {
                    value: { 'cron-enabled': status.hsmScheduled ?? true },
                  },
                },
              },
            },
          };
        }),
      }),
    ),
  );
}

function setupZextrasFaultInterceptor(): void {
  worker.use(
    http.post('/service/admin/soap/zextras', async ({ request }) => {
      const body = (await request.json()) as {
        Body?: { zextras?: { action?: string } };
      };
      if (body?.Body?.zextras?.action === 'getAllVolumes') {
        return HttpResponse.json(
          {
            Body: {
              Fault: {
                Code: 'service.FAILURE',
                Reason: { Text: 'Failed to load volumes' },
              },
            },
          },
          { status: 500 },
        );
      }
      return HttpResponse.json({ Body: {} });
    }),
  );
}

describe('ServerDetailPanel (browser)', () => {
  describe('CE mode', () => {
    beforeEach(async () => {
      await advancedSupportedApiForBrowser.withAdvancedNotSupported();
    });

    describe('Rendering', () => {
      it('should render the Servers List title', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('Servers List', { exact: true })).toBeVisible();
      });

      it('should render the search input', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByLabelText('Search a server')).toBeInTheDocument();
      });

      it('should show the results footer when there are 10 or fewer servers', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('2 results')).toBeInTheDocument();
        expect(page.getByRole('button', { name: 'Page 2' }).elements()).toHaveLength(0);
      });

      it('should show the loading state while servers are fetching', async () => {
        delayedSoapApiForBrowser('GetAllServers', { server: SERVERS }, 400);
        await setupServerListPanel();

        await expect
          .poll(() => document.querySelector('tbody')?.getAttribute('aria-busy'))
          .toBe('true');
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect
          .poll(() => document.querySelector('tbody')?.getAttribute('aria-busy'))
          .toBeNull();
      });
    });

    describe('Table headers', () => {
      it('should render the Server name column header', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('Server name', { exact: true })).toBeInTheDocument();
      });

      it('should render the Description column header', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect
          .element(page.getByText('Description', { exact: true }).first())
          .toBeInTheDocument();
      });

      it('should not render advanced-only column headers', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('Servers List', { exact: true })).toBeVisible();
        expect(page.getByText('Primary', { exact: true }).elements()).toHaveLength(0);
        expect(page.getByText('Secondary', { exact: true }).elements()).toHaveLength(0);
        expect(page.getByText('Index', { exact: true }).elements()).toHaveLength(0);
        expect(page.getByText('HSM schedule', { exact: true }).elements()).toHaveLength(0);
        expect(page.getByText('Indexer', { exact: true }).elements()).toHaveLength(0);
      });
    });

    describe('Server list with data', () => {
      it('should display server names', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('mailstore2.test.com')).toBeInTheDocument();
      });

      it('should display server descriptions', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('Primary mailstore')).toBeInTheDocument();
        await expect.element(page.getByText('Secondary mailstore')).toBeInTheDocument();
      });

      it('should render a row when the server has no description', async () => {
        setupGetAllServersInterceptor([buildServer(3)]);
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore03.test.com')).toBeInTheDocument();
      });
    });

    describe('Search', () => {
      it('should filter the list by server name', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();

        await page.getByLabelText('Search a server').fill('mailstore2');

        await expect.element(page.getByText('mailstore2.test.com')).toBeInTheDocument();
        expect(page.getByText('mailstore1.test.com').elements()).toHaveLength(0);
        await expect.element(page.getByText('1 result')).toBeInTheDocument();
      });

      it('should show the empty state when search matches no servers', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();

        await page.getByLabelText('Search a server').fill('no-such-server');

        await expect.element(page.getByText('This list is empty.')).toBeInTheDocument();
        expect(page.getByText('mailstore1.test.com').elements()).toHaveLength(0);
      });
    });

    describe('Sorting', () => {
      it('should sort by server name when the header is clicked', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();

        await userEvent.click(page.getByText('Server name', { exact: true }));

        await expect
          .poll(() => {
            const header = Array.from(document.querySelectorAll('thead th')).find((th) =>
              th.textContent?.includes('Server name'),
            );
            return header?.getAttribute('aria-sort') ?? null;
          })
          .toBe('descending');

        await expect
          .poll(() => {
            const names = page
              .getByText(/mailstore\d\.test\.com/)
              .elements()
              .map((el) => el.textContent);
            return names;
          })
          .toEqual(['mailstore2.test.com', 'mailstore1.test.com']);
      });

      it('should restore name ascending when sorting is cleared', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();

        await userEvent.click(page.getByText('Server name', { exact: true }));
        await expect
          .poll(() => {
            const header = Array.from(document.querySelectorAll('thead th')).find((th) =>
              th.textContent?.includes('Server name'),
            );
            return header?.getAttribute('aria-sort') ?? null;
          })
          .toBe('descending');

        await userEvent.click(page.getByText('Server name', { exact: true }));

        await expect
          .poll(() => {
            const header = Array.from(document.querySelectorAll('thead th')).find((th) =>
              th.textContent?.includes('Server name'),
            );
            return header?.getAttribute('aria-sort') ?? null;
          })
          .toBe('ascending');
        await expect
          .poll(() => {
            const names = page
              .getByText(/mailstore\d\.test\.com/)
              .elements()
              .map((el) => el.textContent);
            return names;
          })
          .toEqual(['mailstore1.test.com', 'mailstore2.test.com']);
      });
    });

    describe('Pagination', () => {
      it('should show pagination and move to page 2 when there are more than 10 servers', async () => {
        const manyServers = Array.from({ length: 12 }, (_, index) =>
          buildServer(index + 1, { description: `Server ${index + 1}` }),
        );
        setupGetAllServersInterceptor(manyServers);
        await setupServerListPanel();

        await expect.element(page.getByText('mailstore01.test.com')).toBeInTheDocument();
        await expect.element(page.getByRole('button', { name: 'Page 2' })).toBeInTheDocument();
        expect(page.getByText('mailstore11.test.com').elements()).toHaveLength(0);

        await userEvent.click(page.getByRole('button', { name: 'Page 2' }));

        await expect.element(page.getByText('mailstore11.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('mailstore12.test.com')).toBeInTheDocument();
        expect(page.getByText('mailstore01.test.com').elements()).toHaveLength(0);
      });

      it('should clamp to page 1 when a search shrinks the result set', async () => {
        const manyServers = Array.from({ length: 12 }, (_, index) =>
          buildServer(index + 1, { description: `Server ${index + 1}` }),
        );
        setupGetAllServersInterceptor(manyServers);
        await setupServerListPanel();

        await userEvent.click(page.getByRole('button', { name: 'Page 2' }));
        await expect.element(page.getByText('mailstore11.test.com')).toBeInTheDocument();

        await page.getByLabelText('Search a server').fill('mailstore01');

        await expect.element(page.getByText('mailstore01.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('1 result')).toBeInTheDocument();
        expect(page.getByRole('button', { name: 'Page 2' }).elements()).toHaveLength(0);
      });

      it('should change the page size from the pagination controls', async () => {
        const manyServers = Array.from({ length: 12 }, (_, index) =>
          buildServer(index + 1, { description: `Server ${index + 1}` }),
        );
        setupGetAllServersInterceptor(manyServers);
        await setupServerListPanel();

        await expect.element(page.getByText('mailstore01.test.com')).toBeInTheDocument();
        expect(page.getByText('mailstore11.test.com').elements()).toHaveLength(0);

        await page.getByRole('combobox', { name: 'Rows per page' }).selectOptions('25');

        await expect.element(page.getByText('mailstore01.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('mailstore11.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('mailstore12.test.com')).toBeInTheDocument();
      });
    });

    describe('Empty state', () => {
      it('should show empty list message when no servers exist', async () => {
        setupGetAllServersInterceptor([]);
        await setupServerListPanel();
        await expect.element(page.getByText('This list is empty.')).toBeInTheDocument();
      });
    });

    describe('Server row click navigation', () => {
      afterEach(() => {
        mockedReplaceHistory.mockClear();
      });

      it('should navigate to data volumes when clicking the first server row', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();

        await userEvent.click(page.getByText('mailstore1.test.com'));

        expect(mockedReplaceHistory).toHaveBeenCalledWith(`/mailstore1.test.com/${DATA_VOLUMES}`);
      });

      it('should navigate to data volumes when clicking the second server row', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();

        await userEvent.click(page.getByText('mailstore2.test.com'));

        expect(mockedReplaceHistory).toHaveBeenCalledWith(`/mailstore2.test.com/${DATA_VOLUMES}`);
      });

      it('should navigate to data volumes from the open arrow', async () => {
        setupGetAllServersInterceptor();
        await setupServerListPanel();

        await userEvent.click(
          page.getByRole('button', { name: 'Open server for mailstore1.test.com' }),
        );

        expect(mockedReplaceHistory).toHaveBeenCalledWith(`/mailstore1.test.com/${DATA_VOLUMES}`);
      });
    });
  });

  describe('Advanced mode', () => {
    beforeEach(async () => {
      await advancedSupportedApiForBrowser.withAdvancedSupported();
    });

    describe('Table headers', () => {
      it('should render all advanced column headers', async () => {
        setupGetAllServersInterceptor();
        setupZextrasInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('Server name', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('Primary', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('Secondary', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('Index', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('HSM schedule', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('Indexer', { exact: true })).toBeInTheDocument();
        await expect
          .element(page.getByText('Description', { exact: true }).first())
          .toBeInTheDocument();
      });
    });

    describe('Server list with data', () => {
      it('should display server names and scheduled/running badges', async () => {
        setupGetAllServersInterceptor();
        setupZextrasInterceptor();
        await setupServerListPanel();
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('mailstore2.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('Primary mailstore')).toBeInTheDocument();
        await expect.element(page.getByText('Scheduled').first()).toBeInTheDocument();
        await expect.element(page.getByText('Running').first()).toBeInTheDocument();
      });

      it('should display volume counts for each advanced column', async () => {
        setupGetAllServersInterceptor([SERVERS[0]]);
        setupZextrasInterceptor([SERVERS[0].name], {
          [SERVERS[0].name]: {
            primaries: ['p1', 'p2', 'p3'],
            secondaries: ['s1', 's2'],
            indexes: ['i1', 'i2', 'i3', 'i4'],
          },
        });
        await setupServerListPanel();

        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('3', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('2', { exact: true })).toBeInTheDocument();
        await expect.element(page.getByText('4', { exact: true })).toBeInTheDocument();
      });

      it('should display disabled and not-running badges', async () => {
        setupGetAllServersInterceptor([SERVERS[0]]);
        setupZextrasInterceptor([SERVERS[0].name], {
          [SERVERS[0].name]: {
            hsmScheduled: false,
            indexerRunning: false,
          },
        });
        await setupServerListPanel();

        await expect.element(page.getByText('Disabled')).toBeInTheDocument();
        await expect.element(page.getByText('Not Running')).toBeInTheDocument();
      });

      it('should render advanced rows when volume counts are missing', async () => {
        setupGetAllServersInterceptor([SERVERS[0]]);
        setupZextrasInterceptor([SERVERS[0].name], {
          [SERVERS[0].name]: { omitVolumes: true },
        });
        await setupServerListPanel();

        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('Scheduled')).toBeInTheDocument();
        await expect.element(page.getByText('Running')).toBeInTheDocument();
      });
    });

    describe('Loading state', () => {
      it('should show loading while the advanced summary is fetching', async () => {
        setupGetAllServersInterceptor();
        delayedBrowserZextrasActionInterceptor(
          'getAllVolumes',
          () =>
            HttpResponse.json({
              Body: {
                response: {
                  content: JSON.stringify({
                    ok: true,
                    response: {
                      [SERVERS[0].name]: {
                        response: {
                          primaries: ['vol1'],
                          secondaries: ['vol2'],
                          indexes: ['idx1'],
                        },
                      },
                      [SERVERS[1].name]: {
                        response: {
                          primaries: ['vol1'],
                          secondaries: ['vol2'],
                          indexes: ['idx1'],
                        },
                      },
                    },
                  }),
                },
              },
            }),
          400,
        );
        worker.use(
          http.get('/service/extension/zextras_admin/core/getAllServers', async () => {
            await new Promise((resolve) => setTimeout(resolve, 400));
            return HttpResponse.json({
              servers: SERVERS.map((server) => ({
                [server.name]: {
                  name: server.name,
                  ZxPowerstore: {
                    services: { 'indexer-manager': { running: true } },
                    attributes: {
                      powerstoreMoveScheduler: {
                        value: { 'cron-enabled': true },
                      },
                    },
                  },
                },
              })),
            });
          }),
        );
        await setupServerListPanel();

        await expect
          .poll(() => document.querySelector('tbody')?.getAttribute('aria-busy'))
          .toBe('true');
        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
      }, 20_000);
    });

    describe('Error state', () => {
      it('should show the error state and reload servers on retry', async () => {
        setupGetAllServersInterceptor();
        setupZextrasFaultInterceptor();
        await setupServerListPanel();

        await expect.element(page.getByText('Something went wrong')).toBeInTheDocument();
        await expect
          .element(page.getByText('We could not load servers. Try again.'))
          .toBeInTheDocument();

        setupZextrasInterceptor();
        await userEvent.click(page.getByRole('button', { name: 'Retry' }));

        await expect.element(page.getByText('mailstore1.test.com')).toBeInTheDocument();
        await expect.element(page.getByText('Scheduled').first()).toBeInTheDocument();
      }, 20_000);
    });

    describe('Server row click navigation', () => {
      afterEach(() => {
        mockedReplaceHistory.mockClear();
      });

      it('should navigate to data volumes when clicking a server row in advanced mode', async () => {
        setupGetAllServersInterceptor();
        setupZextrasInterceptor();
        await setupServerListPanel();

        await userEvent.click(page.getByText('mailstore1.test.com'));

        expect(mockedReplaceHistory).toHaveBeenCalledWith(`/mailstore1.test.com/${DATA_VOLUMES}`);
      });

      it('should navigate to data volumes from the open arrow in advanced mode', async () => {
        setupGetAllServersInterceptor();
        setupZextrasInterceptor();
        await setupServerListPanel();

        await userEvent.click(
          page.getByRole('button', { name: 'Open server for mailstore2.test.com' }),
        );

        expect(mockedReplaceHistory).toHaveBeenCalledWith(`/mailstore2.test.com/${DATA_VOLUMES}`);
      });
    });
  });
});
