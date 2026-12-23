/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import '../../../web-components/ds-text';

import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { DARK, useDarkScheme } from '../../../theme/tests/dark-scheme';
import type { DsText } from '../../../web-components/ds-text';
import { CustomChip } from '../CustomChip';

describe('CustomChip colours in dark mode', () => {
  useDarkScheme();

  it('draws the label with the text ink, readable on the dark chip', async () => {
    await render(<CustomChip label="user@example.com" />);
    const label = page.getByText('user@example.com').element().closest('ds-text') as DsText;
    await label.updateComplete;
    const inner = label.shadowRoot?.firstElementChild;
    if (!inner) throw new Error('ds-text rendered no inner element');
    expect(getComputedStyle(inner).color).toBe(DARK.text);
  });
});
