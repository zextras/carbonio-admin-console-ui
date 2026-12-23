/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { setupBrowserTest, useDarkScheme } from 'admin-ui-test-utils';
import { describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';

import { Composer } from '../composer';

// The real TinyMCE loads CDN assets and renders after teardown (AGENTS.md rule 5); the
// wrapper is what this test is about.
function MockEditor() {
  return <textarea aria-label="Editor" />;
}
vi.mock('@tinymce/tinymce-react', () => ({ Editor: MockEditor }));

describe('Composer dark mode', () => {
  useDarkScheme();

  it('keeps the editor on a light surface (TinyMCE has no dark skin here)', async () => {
    await setupBrowserTest(<Composer />);
    const editor = page.getByRole('textbox', { name: 'Editor' });
    await expect.element(editor).toBeVisible();
    const container = editor.element().parentElement as HTMLElement;
    expect(getComputedStyle(container).colorScheme).toBe('light only');
    expect(getComputedStyle(container).backgroundColor).toBe('rgb(255, 255, 255)');
  });
});
