/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { domainByIdKey, useContextBridge } from '@zextras/ui-shared';
import {
  createBrowserSoapAPIInterceptor,
  getQueryClient,
  resetMockWorker,
  setupBrowserTest as _setupBrowserTest,
  worker,
} from 'admin-ui-test-utils';
import { format } from 'date-fns';
import { http, HttpResponse } from 'msw';
import { type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { type RenderResult } from 'vitest-browser-react';

import { DomainResources } from '../domain-resources';

const DOMAIN_ID = 'test-domain-id';
const DOMAIN_NAME = 'example.com';
const SYSTEM_EXCLUSION = '(!(zimbraIsSystemAccount=TRUE))';
const SEARCH_LABEL = "I'm looking for this resource…";

function setupBrowserTest(ui: ReactElement, subPath = ''): Promise<RenderResult> {
  const queryClient = getQueryClient();
  queryClient.setQueryData(domainByIdKey(DOMAIN_ID, 1), {
    id: DOMAIN_ID,
    name: DOMAIN_NAME,
    a: [{ n: 'zimbraDomainName', _content: DOMAIN_NAME }],
  });
  return _setupBrowserTest(ui, {
    queryClient,
    withDomainIdRoute: true,
    initialRouterEntry: `/${DOMAIN_ID}${subPath}`,
  });
}

type ResourceAttribute = { n: string; _content: string };

type ResourceEntry = {
  name: string;
  id: string;
  a: Array<ResourceAttribute>;
};

function buildResource(
  email: string,
  id: string,
  overrides: {
    displayName?: string;
    status?: string;
    type?: string;
    lastLogon?: string;
    description?: string;
  } = {},
): ResourceEntry {
  const {
    displayName = email.split('@')[0],
    status = 'active',
    type = 'Location',
    lastLogon = '',
    description = '',
  } = overrides;

  const attrs: Array<ResourceAttribute> = [
    { n: 'displayName', _content: displayName },
    { n: 'zimbraAccountStatus', _content: status },
    { n: 'zimbraCalResType', _content: type },
    { n: 'description', _content: description },
    { n: 'zimbraId', _content: id },
  ];

  if (lastLogon) {
    attrs.push({ n: 'zimbraLastLogonTimestamp', _content: lastLogon });
  }

  return { name: email, id, a: attrs };
}

const RESOURCES: Array<ResourceEntry> = [
  buildResource('room1@example.com', 'res-1', {
    displayName: 'Conference Room A',
    status: 'active',
    type: 'Location',
    description: 'Main conference room',
  }),
  buildResource('projector@example.com', 'res-2', {
    displayName: 'Projector',
    status: 'closed',
    type: 'Equipment',
    description: 'Portable projector',
  }),
  buildResource('car@example.com', 'res-3', {
    displayName: 'Company Car',
    status: 'active',
    type: 'Equipment',
    lastLogon: '20260215143000.000Z',
    description: 'Fleet vehicle',
  }),
];

type SearchDirectoryParams = {
  query?: string;
  offset?: number;
  limit?: number;
  types?: string;
  domain?: string;
  // Sent as 1 for an ascending sort and omitted for a descending one.
  sortBy?: string;
  sortAscending?: number;
};

type SearchDirectoryResult = {
  calresource: Array<ResourceEntry>;
  searchTotal: number;
  more: boolean;
};

/** The editor loads a resource through GetAccount, like any account. */
function interceptGetResourceAccount(): void {
  createBrowserSoapAPIInterceptor('GetAccount', {
    account: [
      {
        id: 'res-1',
        name: 'room1@example.com',
        a: [
          { n: 'displayName', _content: 'Conference Room A' },
          { n: 'zimbraId', _content: 'res-1' },
          { n: 'zimbraCalResType', _content: 'Location' },
          { n: 'zimbraAccountStatus', _content: 'active' },
          { n: 'zimbraMailHost', _content: 'mail.example.com' },
        ],
      },
    ],
  });
}

async function expectResourceEditorOpen(): Promise<void> {
  await expect.element(page.getByText('GENERAL', { exact: true })).toBeVisible();
  await expect.element(page.getByRole('heading', { name: 'Resource' })).toBeVisible();
  await expect.element(page.getByText('USER PREFERENCES')).not.toBeInTheDocument();
}

function listResult(resources: Array<ResourceEntry>): SearchDirectoryResult {
  return { calresource: resources, searchTotal: resources.length, more: false };
}

/** Collects every SearchDirectory call and answers it through `handler`. */
function interceptSearchDirectory(
  handler: (params: SearchDirectoryParams) => SearchDirectoryResult = () => listResult(RESOURCES),
): Array<SearchDirectoryParams> {
  const calls: Array<SearchDirectoryParams> = [];
  worker.use(
    http.post('/service/admin/soap/SearchDirectoryRequest', async ({ request }) => {
      const body = await request.clone().json();
      const params =
        (body as { Body?: { SearchDirectoryRequest?: SearchDirectoryParams } }).Body
          ?.SearchDirectoryRequest ?? {};
      calls.push(params);
      return HttpResponse.json({ Body: { SearchDirectoryResponse: handler(params) } });
    }),
  );
  return calls;
}

function pagedResources(count: number): Array<ResourceEntry> {
  return Array.from({ length: count }, (_, index) =>
    buildResource(`resource${index}@example.com`, `res-p${index}`),
  );
}

function pagedHandler(
  resources: Array<ResourceEntry>,
): (params: SearchDirectoryParams) => SearchDirectoryResult {
  return (params) => {
    const offset = params.offset ?? 0;
    const limit = params.limit ?? 10;
    return {
      calresource: resources.slice(offset, offset + limit),
      searchTotal: resources.length,
      more: offset + limit < resources.length,
    };
  };
}

const BULK_RESOURCES: Array<ResourceEntry> = [
  buildResource('room1@example.com', 'res-1', {
    displayName: 'Conference Room A',
    status: 'active',
  }),
  buildResource('projector@example.com', 'res-2', { displayName: 'Projector', status: 'closed' }),
  buildResource('car@example.com', 'res-3', { displayName: 'Company Car', status: 'locked' }),
];

type BatchItem = { requestId: string; id: string; a?: Array<ResourceAttribute> };

type BatchBody = {
  onerror?: string;
  ModifyCalendarResourceRequest?: Array<BatchItem>;
};

/** Collects every BatchRequest body and answers it through `handler`. */
function interceptBatch(handler: (body: BatchBody) => Record<string, unknown>): Array<BatchBody> {
  const calls: Array<BatchBody> = [];
  worker.use(
    http.post('/service/admin/soap/BatchRequest', async ({ request }) => {
      const json = await request.clone().json();
      const body = (json as { Body?: { BatchRequest?: BatchBody } }).Body?.BatchRequest ?? {};
      calls.push(body);
      return HttpResponse.json({ Body: { BatchResponse: handler(body) } });
    }),
  );
  return calls;
}

function answerModify(failedIds: Array<string> = []): (body: BatchBody) => Record<string, unknown> {
  return (body) => {
    const items = body.ModifyCalendarResourceRequest ?? [];
    return {
      ModifyCalendarResourceResponse: items
        .filter((item) => !failedIds.includes(item.id))
        .map((item) => ({ requestId: item.requestId })),
      Fault: items
        .filter((item) => failedIds.includes(item.id))
        .map((item) => ({ requestId: item.requestId, Reason: { Text: 'failed' } })),
    };
  };
}

function statusChanges(body: BatchBody | undefined): Array<[string, string | undefined]> {
  return (body?.ModifyCalendarResourceRequest ?? []).map((item) => [
    item.id,
    item.a?.[0]?._content,
  ]);
}

type Point = { x: number; y: number };

/** Center of the overlap of two boxes, or undefined when they do not overlap. */
function overlapCenter(a: DOMRect, b: DOMRect): Point | undefined {
  const left = Math.max(a.left, b.left);
  const right = Math.min(a.right, b.right);
  const top = Math.max(a.top, b.top);
  const bottom = Math.min(a.bottom, b.bottom);
  return left < right && top < bottom
    ? { x: (left + right) / 2, y: (top + bottom) / 2 }
    : undefined;
}

async function selectRows(...indexes: Array<number>): Promise<void> {
  for (const index of indexes) {
    await userEvent.click(page.getByRole('checkbox', { name: 'Select row' }).nth(index));
  }
}

function notifications() {
  return page.getByRole('region', { name: 'Notifications' });
}

function bulkButton(selected: number, name: string) {
  return page
    .getByRole('toolbar', { name: `Bulk actions, ${selected} selected` })
    .getByRole('button', { name });
}

describe('DomainResources (browser)', () => {
  afterEach(() => {
    resetMockWorker();
  });

  describe('Rendering', () => {
    it('renders the Resources heading and catalog count', async () => {
      interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);

      await expect.element(page.getByRole('heading', { name: 'Resources' })).toBeVisible();
      await expect.element(page.getByText('3 resources')).toBeVisible();
    });

    it('renders the expected column headers', async () => {
      interceptSearchDirectory(() => listResult([]));
      await setupBrowserTest(<DomainResources />);

      await expect.element(page.getByText('Resource', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Email', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Type', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Status', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Last Access', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Description', { exact: true })).toBeVisible();
      await expect.element(page.getByRole('button', { name: /filters/i })).toBeVisible();
    });

    it('displays resource rows', async () => {
      interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);

      await expect.element(page.getByText('Conference Room A')).toBeVisible();
      await expect.element(page.getByText('projector@example.com')).toBeVisible();
      await expect.element(page.getByText('Location', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Equipment', { exact: true }).first()).toBeVisible();
      await expect.element(page.getByText('Active', { exact: true }).first()).toBeVisible();
      await expect.element(page.getByText('Closed', { exact: true })).toBeVisible();
      await expect.element(page.getByText('Never logged In').first()).toBeVisible();
      await expect.element(page.getByText('Main conference room')).toBeVisible();
    });

    it('formats last access in 24-hour time', async () => {
      interceptSearchDirectory(() =>
        listResult([
          buildResource('late@example.com', 'res-late', {
            displayName: 'Late Room',
            lastLogon: '20260215230000.000Z',
          }),
        ]),
      );
      await setupBrowserTest(<DomainResources />);

      // 'HH' renders 23:00 UTC as e.g. "00:00" in UTC+1 where 'hh' would give "12:00".
      const expected = format(new Date(Date.UTC(2026, 1, 15, 23, 0)), 'yy/MM/dd | HH:mm');
      await expect.element(page.getByText(expected, { exact: true })).toBeVisible();
    });
  });

  describe('Query', () => {
    it('sends the status and type filters in the query', async () => {
      const calls = interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();

      await page.getByRole('button', { name: /filters/i }).click();
      const filtersDialog = page.getByRole('dialog', { name: 'Filters' });
      await filtersDialog.getByText('Closed', { exact: true }).click();
      await filtersDialog.getByText('Equipment', { exact: true }).click();
      await filtersDialog.getByRole('button', { name: /^APPLY$/i }).click();

      await expect
        .poll(() =>
          calls.some(
            (call) =>
              String(call.query).includes('zimbraAccountStatus=closed') &&
              String(call.query).includes('zimbraCalResType=Equipment'),
          ),
        )
        .toBe(true);
    });

    it('escapes special characters in the search query', async () => {
      const calls = interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();

      await page.getByLabelText(SEARCH_LABEL).fill('a*(');

      await expect
        .poll(() => calls.some((call) => String(call.query).includes(String.raw`a\2a\28`)), {
          timeout: 5000,
        })
        .toBe(true);
    });

    it('always excludes system resources', async () => {
      const calls = interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();

      await page.getByLabelText(SEARCH_LABEL).fill('room');
      await expect
        .poll(() => calls.some((call) => String(call.query).includes('room')), { timeout: 5000 })
        .toBe(true);

      for (const call of calls) {
        const query = String(call.query);
        expect(query === SYSTEM_EXCLUSION || query.endsWith(`${SYSTEM_EXCLUSION})`)).toBe(true);
        expect(query.startsWith('(&') || query === SYSTEM_EXCLUSION).toBe(true);
      }
      expect(calls[0]).toHaveProperty('types', 'resources');
      expect(calls[0]).toHaveProperty('domain', DOMAIN_NAME);
    });

    it('returns to the first page when searching', async () => {
      const calls = interceptSearchDirectory(pagedHandler(pagedResources(15)));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('resource0@example.com')).toBeVisible();

      await page.getByRole('button', { name: 'Next page' }).click();
      await expect.poll(() => calls.some((call) => call.offset === 10)).toBe(true);

      await page.getByLabelText(SEARCH_LABEL).fill('resource1');

      await expect
        .poll(
          () =>
            calls.some(
              (call) => String(call.query).includes('resource1') && (call.offset ?? 0) === 0,
            ),
          { timeout: 5000 },
        )
        .toBe(true);
    });
  });

  describe('States', () => {
    it('shows the empty state with the search still enabled', async () => {
      interceptSearchDirectory(() => listResult([]));
      await setupBrowserTest(<DomainResources />);

      await expect.element(page.getByText('This list is empty.')).toBeVisible();
      await expect.element(page.getByLabelText(SEARCH_LABEL)).not.toHaveAttribute('disabled');
    });

    it('shows the error state when the search fails', async () => {
      worker.use(
        http.post('/service/admin/soap/SearchDirectoryRequest', () =>
          HttpResponse.json(
            { Body: { Fault: { Reason: { Text: 'Search failed' } } } },
            { status: 500 },
          ),
        ),
      );
      await setupBrowserTest(<DomainResources />);

      await expect.element(page.getByText('Something went wrong')).toBeVisible();
    });
  });

  describe('Navigation', () => {
    it('opens the create wizard', async () => {
      interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();

      await page.getByRole('button', { name: 'Create resource' }).click();

      await expect.element(page.getByText('Create Resource')).toBeVisible();
    });

    it('paints the create wizard above the sticky table header', async () => {
      interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();

      await page.getByRole('button', { name: 'Create resource' }).click();
      const dialog = page.getByRole('dialog', { name: 'Create Resource' });
      await expect.element(dialog).toBeVisible();

      const panel = dialog.element();
      const headerCells = page
        .getByRole('table', { name: 'Resources' })
        .element()
        .querySelectorAll('th');
      const covered = [...headerCells]
        .map((header) =>
          overlapCenter(header.getBoundingClientRect(), panel.getBoundingClientRect()),
        )
        .filter((point): point is Point => point !== undefined);
      expect(covered.length).toBeGreaterThan(0);
      const topmost = covered.map(({ x, y }) => document.elementFromPoint(x, y));
      expect(topmost.every((element) => element !== null && panel.contains(element))).toBe(true);
    });

    it('opens the resource editor on row click', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />);

      await page.getByText('Conference Room A').click();

      await expectResourceEditorOpen();
    });
  });

  describe('Editor in the content panel', () => {
    const LIST_PATH = `/${DOMAIN_ID}/resources`;

    function currentPath(): string | undefined {
      return useContextBridge.getState().functions.getHistory?.()?.location?.pathname;
    }

    const editorHeading = () => page.getByRole('heading', { name: 'room1@example.com' });
    const resourcesTable = () => page.getByRole('table', { name: 'Resources' });

    it('opens the editor in place of the list and changes the URL', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />, '/resources');

      await page.getByText('Conference Room A').click();

      await expectResourceEditorOpen();
      await expect.poll(currentPath).toBe(`${LIST_PATH}/edit/res-1`);
      await expect.element(resourcesTable()).not.toBeInTheDocument();
      expect(page.getByRole('dialog').elements()).toHaveLength(0);
    });

    it('shows the list again with its search kept after closing the editor', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />, '/resources');
      await userEvent.fill(page.getByLabelText(SEARCH_LABEL), 'room');

      await page.getByText('Conference Room A').click();
      await expectResourceEditorOpen();
      await page.getByRole('button', { name: 'BACK', exact: true }).click();

      await expect.element(resourcesTable()).toBeVisible();
      await expect.element(page.getByLabelText(SEARCH_LABEL)).toHaveValue('room');
      await expect.poll(currentPath).toBe(LIST_PATH);
      expect(editorHeading().elements()).toHaveLength(0);
    });

    it('closes the editor on browser Back', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />, '/resources');

      await page.getByText('Conference Room A').click();
      await expectResourceEditorOpen();
      useContextBridge.getState().functions.getHistory?.()?.goBack();

      await expect.element(resourcesTable()).toBeVisible();
      await expect.poll(currentPath).toBe(LIST_PATH);
      expect(editorHeading().elements()).toHaveLength(0);
    });

    it('opens the resource editor from a direct link', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />, '/resources/edit/res-1');

      await expectResourceEditorOpen();
      await expect.element(editorHeading()).toBeVisible();
      await expect.element(resourcesTable()).not.toBeInTheDocument();
    });
  });

  describe('Sorting', () => {
    // The sort the view asked the server for, in order: [field, '1' ascending or '0' descending].
    function requestedSorts(calls: Array<SearchDirectoryParams>): Array<[string, string]> {
      return calls
        .filter((call) => call.sortBy !== undefined)
        .map((call) => [call.sortBy ?? '', call.sortAscending === 1 ? '1' : '0']);
    }

    // [header, server field, direction of the first click]: text columns start ascending, Last
    // Access starts from the most recent.
    it.each([
      ['Type', 'zimbraCalResType', '1'],
      ['Status', 'zimbraAccountStatus', '1'],
      ['Last Access', 'zimbraLastLogonTimestamp', '0'],
    ])('sorts by the %s column on the server field %s', async (header, field, firstDirection) => {
      const sortCalls = interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await page.getByRole('button', { name: header, exact: true }).click();

      await expect.poll(() => requestedSorts(sortCalls).at(-1)).toEqual([field, firstDirection]);

      await page.getByRole('button', { name: header, exact: true }).click();

      await expect
        .poll(() => requestedSorts(sortCalls).at(-1))
        .toEqual([field, firstDirection === '1' ? '0' : '1']);
    });
  });

  describe('Table width', () => {
    function widthOption(name: 'Standard' | 'Full width') {
      return page.getByRole('radiogroup', { name: 'Width' }).getByRole('radio', { name });
    }

    it('remembers the Full width choice when the page is opened again', async () => {
      interceptSearchDirectory();
      const firstVisit = await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();
      await page.getByRole('button', { name: 'Customize' }).click();
      await expect.element(widthOption('Standard')).toBeChecked();

      await widthOption('Full width').click();
      await expect.element(widthOption('Full width')).toBeChecked();
      await firstVisit.unmount();

      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Conference Room A')).toBeVisible();
      await page.getByRole('button', { name: 'Customize' }).click();
      await expect.element(widthOption('Full width')).toBeChecked();

      // Back to the default, so the choice does not leak into later tests.
      await widthOption('Standard').click();
      await expect.element(widthOption('Standard')).toBeChecked();
    });
  });

  describe('Row click while rows are selected', () => {
    it('selects the clicked row instead of opening the editor', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0);
      await page.getByText('Projector').click();

      await expect
        .element(page.getByRole('toolbar', { name: 'Bulk actions, 2 selected' }))
        .toBeVisible();
      await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('deselects a selected row on click', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 2);
      await page.getByText('Company Car').click();

      await expect
        .element(page.getByRole('toolbar', { name: 'Bulk actions, 1 selected' }))
        .toBeVisible();
      await expect.element(page.getByRole('dialog')).not.toBeInTheDocument();
    });

    it('opens the editor again once the last selected row is clicked off', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0);
      await page.getByText('Conference Room A').click();
      await expect
        .element(page.getByRole('searchbox', { name: `I'm looking for this resource…` }))
        .toBeVisible();

      await page.getByText('Conference Room A').click();

      await expectResourceEditorOpen();
    });
  });

  describe('Row actions', () => {
    it('opens the resource editor from the row action menu', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      await setupBrowserTest(<DomainResources />);

      await page.getByRole('button', { name: 'Actions for Conference Room A' }).click();
      await page.getByRole('menuitem', { name: 'Edit resource' }).click();

      await expectResourceEditorOpen();
    });

    it('deletes a resource from the editor header', async () => {
      interceptSearchDirectory();
      interceptGetResourceAccount();
      const deleteRequest = createBrowserSoapAPIInterceptor<{ id: string }, Record<string, never>>(
        'DeleteCalendarResource',
        {},
      );
      await setupBrowserTest(<DomainResources />);

      await page.getByText('Conference Room A').click();
      await expectResourceEditorOpen();
      await page.getByRole('button', { name: 'delete' }).click();
      await page.getByRole('button', { name: 'Delete it instead' }).click();

      expect(await deleteRequest).toHaveProperty('id', 'res-1');
      await expect.element(page.getByText('Resource has been deleted successfully')).toBeVisible();
      await expect.element(page.getByRole('heading', { name: 'Resource' })).not.toBeInTheDocument();
    });

    it('deletes a resource from the row action menu', async () => {
      interceptSearchDirectory();
      const deleteRequest = createBrowserSoapAPIInterceptor<{ id: string }, Record<string, never>>(
        'DeleteCalendarResource',
        {},
      );
      await setupBrowserTest(<DomainResources />);

      await page.getByRole('button', { name: 'Actions for Conference Room A' }).click();
      await page.getByRole('menuitem', { name: 'Delete resource' }).click();
      await expect.element(page.getByText('You are deleting room1@example.com')).toBeVisible();
      await page.getByRole('button', { name: 'Delete it instead' }).click();

      expect(await deleteRequest).toHaveProperty('id', 'res-1');
      await expect.element(page.getByText('Resource has been deleted successfully')).toBeVisible();
      await expect
        .element(page.getByText('You are deleting room1@example.com'))
        .not.toBeInTheDocument();
    });

    it('disables closing in the delete dialog for a closed resource', async () => {
      interceptSearchDirectory();
      await setupBrowserTest(<DomainResources />);

      await page.getByRole('button', { name: 'Actions for Projector' }).click();
      await page.getByRole('menuitem', { name: 'Delete resource' }).click();

      await expect.element(page.getByRole('button', { name: 'Close the resource' })).toBeDisabled();
    });
  });

  describe('Bulk actions', () => {
    // BULK_RESOURCES: res-1 Conference Room A active, res-2 Projector closed, res-3 Company Car locked.
    it('activates the selected resources and undoes to their previous status', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify());
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(1, 2);
      await bulkButton(2, 'Activate').click();

      await expect.poll(() => batches.length).toBe(1);
      expect(statusChanges(batches[0])).toEqual([
        ['res-2', 'active'],
        ['res-3', 'active'],
      ]);
      await expect
        .element(notifications().getByText('2 resources activated', { exact: true }))
        .toBeVisible();

      await notifications().getByRole('button', { name: 'Undo' }).click();

      await expect.poll(() => batches.length).toBe(2);
      expect(statusChanges(batches[1])).toEqual([
        ['res-2', 'closed'],
        ['res-3', 'locked'],
      ]);
      await expect.element(page.getByText('Resources restored')).toBeVisible();
    });

    it('activates only the selected resources that are not active yet', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify());
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 1);
      await bulkButton(2, 'Activate').click();

      await expect.poll(() => batches.length).toBe(1);
      expect(statusChanges(batches[0])).toEqual([['res-2', 'active']]);
      await expect.element(page.getByText('1 resources activated')).toBeVisible();
    });

    it('says so when every selected resource is already active', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify());
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0);
      await bulkButton(1, 'Activate').click();

      await expect
        .element(page.getByText('The selected resources are already active'))
        .toBeVisible();
      expect(batches).toHaveLength(0);
    });

    it('reports a partly failed activation and undoes only the activated resources', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify(['res-3']));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(1, 2);
      await bulkButton(2, 'Activate').click();

      await expect
        .element(notifications().getByText('1 succeeded, 1 failed', { exact: true }))
        .toBeVisible();
      await notifications().getByRole('button', { name: 'Undo' }).click();

      await expect.poll(() => batches.length).toBe(2);
      expect(statusChanges(batches[1])).toEqual([['res-2', 'closed']]);
      await expect.element(page.getByText('Resources restored')).toBeVisible();
    });

    it('keeps the selection when every activation fails', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      interceptBatch(answerModify(['res-2', 'res-3']));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(1, 2);
      await bulkButton(2, 'Activate').click();

      await expect
        .element(page.getByText('Could not activate the selected resources'))
        .toBeVisible();
      await expect.element(page.getByRole('checkbox', { name: 'Select row' }).nth(1)).toBeChecked();
      await expect.element(page.getByRole('checkbox', { name: 'Select row' }).nth(2)).toBeChecked();
    });

    it('closes the selected resources and undoes to their previous status', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify());
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 2);
      await bulkButton(2, 'Close').click();

      await expect.poll(() => batches.length).toBe(1);
      expect(batches[0].onerror).toBe('continue');
      expect(batches[0].ModifyCalendarResourceRequest?.map((item) => item.requestId)).toEqual([
        'res-1',
        'res-3',
      ]);
      expect(statusChanges(batches[0])).toEqual([
        ['res-1', 'closed'],
        ['res-3', 'closed'],
      ]);
      // The standard success snackbar, in the app's Notifications region.
      await expect
        .element(notifications().getByText('2 resources closed', { exact: true }))
        .toBeVisible();

      await notifications().getByRole('button', { name: 'Undo' }).click();

      await expect.poll(() => batches.length).toBe(2);
      expect(statusChanges(batches[1])).toEqual([
        ['res-1', 'active'],
        ['res-3', 'locked'],
      ]);
      await expect.element(page.getByText('Resources restored')).toBeVisible();
    });

    it('skips already closed resources', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify());
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 1);
      await bulkButton(2, 'Close').click();

      await expect.poll(() => batches.length).toBe(1);
      expect(statusChanges(batches[0])).toEqual([['res-1', 'closed']]);
      await expect.element(page.getByText('1 resources closed')).toBeVisible();
    });

    it('reports partial failures and undoes only the succeeded ones', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      const batches = interceptBatch(answerModify(['res-3']));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 2);
      await bulkButton(2, 'Close').click();

      // One warning snackbar reports the failure and offers the undo: Undo and Close buttons.
      await expect
        .element(notifications().getByText('1 succeeded, 1 failed', { exact: true }))
        .toBeVisible();
      await expect.element(notifications().getByRole('button', { name: 'Close' })).toBeVisible();
      await notifications().getByRole('button', { name: 'Undo' }).click();

      await expect.poll(() => batches.length).toBe(2);
      expect(statusChanges(batches[1])).toEqual([['res-1', 'active']]);
      await expect.element(page.getByText('Resources restored')).toBeVisible();
    });

    it('keeps the selection when every close fails', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      interceptBatch(answerModify(['res-1', 'res-3']));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 2);
      await bulkButton(2, 'Close').click();

      await expect.element(page.getByText('Could not close the selected resources')).toBeVisible();
      await expect.element(page.getByRole('checkbox', { name: 'Select row' }).nth(0)).toBeChecked();
      await expect.element(page.getByRole('checkbox', { name: 'Select row' }).nth(2)).toBeChecked();
      await expect.element(page.getByRole('button', { name: 'Undo' })).not.toBeInTheDocument();
    });

    it('offers Close but no Delete for the selected resources', async () => {
      // a bulk action closing large resources could take down the server
      // this is a known backend issue
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 2);

      await expect.element(bulkButton(2, 'Close')).toBeVisible();
      await expect.element(bulkButton(2, 'Delete')).not.toBeInTheDocument();
    });

    it('clears the selection with Deselect all', async () => {
      interceptSearchDirectory(() => listResult(BULK_RESOURCES));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('Company Car')).toBeVisible();

      await selectRows(0, 2);
      await bulkButton(2, 'Deselect all').click();

      await expect
        .element(page.getByRole('toolbar', { name: 'Bulk actions, 2 selected' }))
        .not.toBeInTheDocument();
      await expect
        .element(page.getByRole('checkbox', { name: 'Select row' }).nth(0))
        .not.toBeChecked();
    });

    it('clears the selection when changing page', async () => {
      const calls = interceptSearchDirectory(pagedHandler(pagedResources(15)));
      await setupBrowserTest(<DomainResources />);
      await expect.element(page.getByText('resource0@example.com')).toBeVisible();

      await selectRows(0);
      const bulkToolbar = page.getByRole('toolbar', { name: 'Bulk actions, 1 selected' });
      await expect.element(bulkToolbar).toBeVisible();

      await page.getByRole('button', { name: 'Next page' }).click();

      await expect.poll(() => calls.some((call) => call.offset === 10)).toBe(true);
      await expect.element(bulkToolbar).not.toBeInTheDocument();
    });
  });
});
