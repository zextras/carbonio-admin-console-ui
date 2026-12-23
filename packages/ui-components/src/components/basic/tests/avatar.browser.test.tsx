/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-react';

import { DARK, useDarkScheme } from '../../../theme/tests/dark-scheme';
import { Avatar } from '../Avatar';

describe('Avatar colours in dark mode', () => {
  useDarkScheme();

  it('draws the initials with on-accent', async () => {
    await render(<Avatar label="John Doe" />);
    expect(getComputedStyle(page.getByText('JD').element()).color).toBe(DARK.onAccent);
  });
});
