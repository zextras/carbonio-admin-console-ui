/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import '../../../../web-components/ds-icon';
import '../../../../web-components/ds-text';

import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { DARK, useDarkScheme } from '../../../../theme/tests/dark-scheme';
import type { DsText } from '../../../../web-components/ds-text';
import { Snackbar } from '../snackbar';

describe('Snackbar colours in dark mode', () => {
  useDarkScheme();

  it.each(['success', 'info', 'warning', 'error'] as const)(
    'uses on-status for the %s label and action',
    async (severity) => {
      await render(
        <Snackbar severity={severity} label="Saved" actionLabel="Undo" onClose={() => {}} />,
      );
      const label = page.getByText('Saved').element().closest('ds-text') as DsText;
      await label.updateComplete;
      const inner = label.shadowRoot?.firstElementChild;
      if (!inner) throw new Error('ds-text rendered no inner element');
      expect(getComputedStyle(inner).color).toBe(DARK.onStatus);
      expect(getComputedStyle(page.getByRole('button', { name: 'Undo' }).element()).color).toBe(
        DARK.onStatus,
      );
    },
  );
});
