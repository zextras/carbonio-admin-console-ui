/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useQueryErrorSnackbar } from '../use-query-error-snackbar';

const closeSnackbar = vi.fn();
const createSnackbar = vi.fn(() => closeSnackbar);

vi.mock('@zextras/ui-components', () => ({
  useSnackbar: () => createSnackbar,
}));

function setup(initialError: unknown) {
  return renderHook((error: unknown) => useQueryErrorSnackbar(error), {
    initialProps: initialError,
  });
}

describe('useQueryErrorSnackbar', () => {
  beforeEach(() => {
    closeSnackbar.mockClear();
    createSnackbar.mockClear();
  });

  it('shows an error snackbar when the error becomes truthy', () => {
    const { rerender } = setup(null);
    expect(createSnackbar).not.toHaveBeenCalled();

    rerender(new Error('Failed to load domains'));

    expect(createSnackbar).toHaveBeenCalledTimes(1);
    expect(createSnackbar).toHaveBeenCalledWith(
      expect.objectContaining({ severity: 'error', label: 'Failed to load domains' }),
    );
  });

  it('closes the snackbar when the error clears', () => {
    const { rerender } = setup(new Error('Failed to load domains'));
    expect(closeSnackbar).not.toHaveBeenCalled();

    rerender(null);

    expect(closeSnackbar).toHaveBeenCalledTimes(1);
  });

  it('closes the snackbar when the component unmounts', () => {
    const { unmount } = setup(new Error('Failed to load domains'));

    unmount();

    expect(closeSnackbar).toHaveBeenCalledTimes(1);
  });
});
