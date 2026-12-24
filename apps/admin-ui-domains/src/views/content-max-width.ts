/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { DataTableWidth } from '@zextras/ui-components';

import { RESOURCES } from '../constants';

function isResourcesPage(pathname: string): boolean {
  return pathname.split('/').findLast((segment) => segment !== '') === RESOURCES;
}

/**
 * The max-width of the domains content panel: the shared detail-view cap, lifted on the
 * resources page while its table is set to full width. Every other page keeps the cap.
 */
export function contentMaxWidth(
  cap: string,
  pathname: string,
  resourcesTableWidth: DataTableWidth,
): string {
  return resourcesTableWidth === 'full' && isResourcesPage(pathname) ? 'none' : cap;
}
