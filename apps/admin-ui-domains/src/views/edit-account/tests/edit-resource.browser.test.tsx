/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  createBrowserSoapAPIInterceptor,
  getQueryClient,
  resetMockWorker,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { GENERAL_SECTION } from '../../../constants';
import type { AccountKind } from '../account-kind';
import { EditAccount } from '../edit-account';

const RESOURCE_ID = 'res-1';
const RESOURCE_NAME = 'room1@example.com';

type Attr = { n: string; _content: string };

const RESOURCE_ATTRS: Array<Attr> = [
  { n: 'displayName', _content: 'Conference Room A' },
  { n: 'zimbraId', _content: RESOURCE_ID },
  { n: 'zimbraCalResType', _content: 'Location' },
  { n: 'zimbraCalResAutoAcceptDecline', _content: 'TRUE' },
  { n: 'zimbraCalResAutoDeclineIfBusy', _content: 'TRUE' },
  { n: 'zimbraCalResAutoDeclineRecurring', _content: 'FALSE' },
  { n: 'zimbraMailHost', _content: 'mail.example.com' },
  { n: 'zimbraAccountStatus', _content: 'active' },
  { n: 'zimbraCOSId', _content: 'cos-1' },
];

function getAccountResponse(overrides: Array<Attr> = []) {
  const names = new Set(overrides.map((attr) => attr.n));
  return {
    account: [
      {
        id: RESOURCE_ID,
        name: RESOURCE_NAME,
        a: [...RESOURCE_ATTRS.filter((attr) => !names.has(attr.n)), ...overrides],
      },
    ],
  };
}

function setupMocks(): void {
  createBrowserSoapAPIInterceptor('GetAccount', getAccountResponse());
  createBrowserSoapAPIInterceptor('SearchDirectory', { cos: [{ name: 'default', id: 'cos-1' }] });
}

function renderEditor(kind?: AccountKind) {
  return setupBrowserTest(
    <EditAccount
      account={{ id: RESOURCE_ID, name: RESOURCE_NAME }}
      kind={kind}
      onClose={(): void => {}}
      onSaved={(): void => {}}
      onDeleted={(): void => {}}
      defaultTab={GENERAL_SECTION}
    />,
    { queryClient: getQueryClient(), withDomainIdRoute: true, initialRouterEntry: '/domain-id' },
  );
}

type ModifyParams = { id: string; a: Array<Attr> };

async function saveAndWait(): Promise<void> {
  await page.getByRole('button', { name: 'Save' }).click();
  await expect.element(page.getByText('Changes have been saved successfully')).toBeVisible();
}

describe('EditAccount for a resource (browser)', () => {
  afterEach(() => {
    resetMockWorker();
  });

  it('shows the resource tabs only', async () => {
    setupMocks();
    await renderEditor('resource');

    await expect.element(page.getByText('GENERAL', { exact: true })).toBeVisible();
    await expect.element(page.getByText('PROFILE', { exact: true })).toBeVisible();
    await expect.element(page.getByText('CONFIGURATION', { exact: true })).toBeVisible();
    await expect.element(page.getByText('USER PREFERENCES')).not.toBeInTheDocument();
    await expect.element(page.getByText('SECURITY', { exact: true })).not.toBeInTheDocument();
    await expect.element(page.getByText('ADMINISTRATION', { exact: true })).not.toBeInTheDocument();
  });

  it('keeps every tab for accounts', async () => {
    setupMocks();
    await renderEditor();

    await expect.element(page.getByText('USER PREFERENCES')).toBeVisible();
    await expect.element(page.getByText('SECURITY', { exact: true })).toBeVisible();
    await expect.element(page.getByText('ADMINISTRATION', { exact: true })).toBeVisible();
  });

  it('shows the resource block and hides person fields', async () => {
    setupMocks();
    await renderEditor('resource');

    await expect.element(page.getByRole('heading', { name: 'Resource' })).toBeVisible();
    await expect.element(page.getByText('Meeting Room')).toBeVisible();
    await expect.element(page.getByText('mail.example.com')).toBeVisible();
    await expect.element(page.getByLabelText(/^Surname/)).not.toBeInTheDocument();
    await expect.element(page.getByText('Storage usage')).not.toBeInTheDocument();
  });

  it('saves resource fields through ModifyCalendarResource', async () => {
    setupMocks();
    const modify = createBrowserSoapAPIInterceptor<ModifyParams, Record<string, never>>(
      'ModifyCalendarResource',
      {},
    );
    await renderEditor('resource');
    await expect.element(page.getByText('mail.example.com')).toBeVisible();
    createBrowserSoapAPIInterceptor(
      'GetAccount',
      getAccountResponse([{ n: 'zimbraCalResMaxNumConflictsAllowed', _content: '3' }]),
    );

    await page.getByLabelText(/^Maximum Conflict Allowed/).fill('3');
    await saveAndWait();

    expect((await modify).a).toContainEqual({
      n: 'zimbraCalResMaxNumConflictsAllowed',
      _content: '3',
    });
    await expect.element(page.getByText('Surname is required')).not.toBeInTheDocument();
    await expect.element(page.getByRole('button', { name: 'Save' })).not.toBeInTheDocument();
  });

  it('writes both scheduling attributes', async () => {
    setupMocks();
    const modify = createBrowserSoapAPIInterceptor<ModifyParams, Record<string, never>>(
      'ModifyCalendarResource',
      {},
    );
    await renderEditor('resource');
    await expect.element(page.getByText('mail.example.com')).toBeVisible();
    createBrowserSoapAPIInterceptor(
      'GetAccount',
      getAccountResponse([
        { n: 'zimbraCalResAutoAcceptDecline', _content: 'FALSE' },
        { n: 'zimbraCalResAutoDeclineIfBusy', _content: 'FALSE' },
      ]),
    );

    await page.getByRole('button', { name: /^Set Policy/ }).click();
    await page.getByRole('option', { name: 'No automatic acceptance if available always' }).click();
    await saveAndWait();

    const { a } = await modify;
    expect(a).toContainEqual({ n: 'zimbraCalResAutoAcceptDecline', _content: 'FALSE' });
    expect(a).toContainEqual({ n: 'zimbraCalResAutoDeclineIfBusy', _content: 'FALSE' });
  });

  it('renames through RenameCalendarResource', async () => {
    setupMocks();
    const rename = createBrowserSoapAPIInterceptor<
      { id: string; newName: string },
      Record<string, never>
    >('RenameCalendarResource', {});
    await renderEditor('resource');
    await expect.element(page.getByText('mail.example.com')).toBeVisible();

    await page.getByLabelText(/^User/).fill('room2');
    await page.getByRole('button', { name: 'Save' }).click();

    expect(await rename).toMatchObject({ id: RESOURCE_ID, newName: 'room2@example.com' });
    await expect.element(page.getByText('Changes have been saved successfully')).toBeVisible();
  });

  it('opens the resource delete dialog from the header', async () => {
    setupMocks();
    await renderEditor('resource');
    await expect.element(page.getByText('mail.example.com')).toBeVisible();

    await page.getByRole('button', { name: 'delete' }).click();

    await expect.element(page.getByText(`You are deleting ${RESOURCE_NAME}`)).toBeVisible();
    await expect.element(page.getByRole('button', { name: 'Close the resource' })).toBeEnabled();
  });
});
