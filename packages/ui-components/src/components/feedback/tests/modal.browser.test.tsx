/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { setupBrowserTest } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { CustomModal } from '../CustomModal';
import { Modal } from '../Modal';

describe('Modal', () => {
  it('is a modal dialog named by its title', async () => {
    await setupBrowserTest(
      <Modal open title="Delete account" onClose={vi.fn()}>
        Body
      </Modal>,
    );

    const dialog = page.getByRole('dialog', { name: 'Delete account', exact: true });
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
  });
});

describe('CustomModal', () => {
  it('is a modal dialog named by its label', async () => {
    await setupBrowserTest(
      <CustomModal open label="Choose a server" onClose={vi.fn()}>
        Body
      </CustomModal>,
    );

    const dialog = page.getByRole('dialog', { name: 'Choose a server', exact: true });
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog).toHaveAttribute('aria-modal', 'true');
  });
});
