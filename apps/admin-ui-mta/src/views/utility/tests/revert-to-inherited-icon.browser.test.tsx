/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { RevertToInheritedIcon } from '../revert-to-inherited-icon';

const LABEL = 'Click to revert to the inherited value';

describe('RevertToInheritedIcon', () => {
  it('is a button named by its label that reverts on click', async () => {
    const onClick = vi.fn();
    await setupBrowserTest(<RevertToInheritedIcon label={LABEL} onClick={onClick} />);

    const button = page.getByRole('button', { name: LABEL, exact: true });
    await expect.element(button).toBeVisible();
    await button.click();

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
