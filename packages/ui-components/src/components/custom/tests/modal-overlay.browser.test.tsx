/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it } from 'vitest';
import { page } from 'vitest/browser';

import { ModalOverlay } from '../modal-overlay';

describe('ModalOverlay', () => {
  it('is a modal dialog named by its label', async () => {
    await setupBrowserTest(
      <ModalOverlay open label="New Distribution List">
        Body
      </ModalOverlay>,
    );

    const dialog = page.getByRole('dialog', { name: 'New Distribution List', exact: true });
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
  });
});
