/*
 * SPDX-FileCopyrightText: 2025 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import {
  createBrowserSoapAPIInterceptor,
  setupBrowserTest,
} from 'admin-ui-test-utils';
import { Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { CosDetailPanel } from '../../src/views/cos/cos-detail-panel';

const mockApiResponse = {
  cos: [
    {
      name: 'firstCOS',
      id: 'e00428a1-0c00-11d9-836a-000d93afea2a',
      isDefaultCos: true,
      a: [
        { n: 'cn', _content: 'firstCOS' },
        { n: 'zimbraId', _content: 'e00428a1-0c00-11d9-836a-000d93afea2a' },
        { n: 'objectClass', _content: 'zimbraCos' },
      ],
    },
    {
      name: 'secondCOS',
      id: 'f27456a8-0c00-11d9-280a-286d93afea2g',
      isDefaultCos: true,
      a: [
        { n: 'cn', _content: 'secondCOS' },
        { n: 'zimbraId', _content: 'f27456a8-0c00-11d9-280a-286d93afea2g' },
        { n: 'objectClass', _content: 'zimbraCos' },
      ],
    },
  ],
  searchTotal: 2,
  more: false,
};

describe('CosDetailPanel', () => {
  afterEach(() => {
  });

  it('should render the COS detail panel with basic structure', async () => {
    void createBrowserSoapAPIInterceptor('SearchDirectory', {});
    createBrowserSoapAPIInterceptor('SearchDirectory', {});
    createBrowserSoapAPIInterceptor('GetAccount', {});

    await setupBrowserTest(
      <Routes>
        <Route path="/cos/*" element={<CosDetailPanel />} />
      </Routes>,
      { initialRouterEntry: '/cos/cos_list', grantRights: 'config' },
    );

    await expect.element(page.getByText('COS List')).toBeVisible();
  });
  it('should show the list of COS elements', async () => {
    void createBrowserSoapAPIInterceptor('SearchDirectory', mockApiResponse);
    createBrowserSoapAPIInterceptor('SearchDirectory', mockApiResponse);
    createBrowserSoapAPIInterceptor('GetAccount', {});

    await setupBrowserTest(
      <Routes>
        <Route path="/cos/*" element={<CosDetailPanel />} />
      </Routes>,
      { initialRouterEntry: '/cos/cos_list', grantRights: 'config' },
    );

    await expect.element(page.getByText('firstCOS')).toBeVisible();
    await expect.element(page.getByText('secondCOS')).toBeVisible();
  });
  it('should show the unfiltered COS catalog count and result footer', async () => {
    // List + catalog SearchDirectory calls on mount.
    void createBrowserSoapAPIInterceptor('SearchDirectory', mockApiResponse);
    createBrowserSoapAPIInterceptor('SearchDirectory', mockApiResponse);
    createBrowserSoapAPIInterceptor('GetAccount', {});

    await setupBrowserTest(
      <Routes>
        <Route path="/cos/*" element={<CosDetailPanel />} />
      </Routes>,
      { initialRouterEntry: '/cos/cos_list', grantRights: 'config' },
    );

    await expect.element(page.getByText('2 COS')).toBeVisible();
    await expect.element(page.getByText('2 results')).toBeVisible();
    await expect.element(page.getByText('firstCOS')).toBeVisible();
    await expect.element(page.getByText('secondCOS')).toBeVisible();
  });
});
