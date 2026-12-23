/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { type ReactElement } from 'react';

/** Module-level filter icon used as Input's CustomIcon (SonarLint S6478-safe). */
export const FilterColumnIcon = (): ReactElement => (
  <ds-icon icon="FunnelOutline" size="large" color="primary-text"></ds-icon>
);
