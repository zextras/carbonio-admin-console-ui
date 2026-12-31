/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DataTableWidth } from '@zextras/ui-components';

import { ADMINISTRATORS, RESOURCES } from '../constants';

function lastPathSegment(pathname: string): string | undefined {
  return pathname.split('/').findLast((segment) => segment !== '');
}

function isResourcesPage(pathname: string): boolean {
  return lastPathSegment(pathname) === RESOURCES;
}

function isAdministratorsListPage(pathname: string): boolean {
  return lastPathSegment(pathname) === ADMINISTRATORS;
}

/**
 * The max-width of the domains content panel: the shared detail-view cap, lifted on the
 * resources or Global Administrators list while that table is set to full width. Every other
 * page, including the account editor, keeps the cap.
 */
export function contentMaxWidth(
  cap: string,
  pathname: string,
  resourcesTableWidth: DataTableWidth,
  administratorsTableWidth: DataTableWidth,
): string {
  if (resourcesTableWidth === 'full' && isResourcesPage(pathname)) {
    return 'none';
  }
  if (administratorsTableWidth === 'full' && isAdministratorsListPage(pathname)) {
    return 'none';
  }
  return cap;
}
