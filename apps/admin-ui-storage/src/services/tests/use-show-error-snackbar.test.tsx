/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useShowErrorSnackbar } from '../use-show-error-snackbar';

const closeSnackbar = vi.fn();
const createSnackbar = vi.fn(() => closeSnackbar);

vi.mock('@zextras/ui-components', () => ({
  useSnackbar: () => createSnackbar,
}));

type QueryState = { isError: boolean; isFetching: boolean };

const FAILED: QueryState = { isError: true, isFetching: false };
const RECOVERED: QueryState = { isError: false, isFetching: false };

function setup(initialQuery: QueryState, onAction?: () => void) {
  return renderHook(
    (query: QueryState) => useShowErrorSnackbar(query, { label: 'Failed to load', onAction }),
    { initialProps: initialQuery },
  );
}

describe('useShowErrorSnackbar', () => {
  beforeEach(() => {
    closeSnackbar.mockClear();
    createSnackbar.mockClear();
  });

  it('shows an error snackbar and runs onAction when the query fails', () => {
    const onAction = vi.fn();

    setup(FAILED, onAction);

    expect(createSnackbar).toHaveBeenCalledWith({ severity: 'error', label: 'Failed to load' });
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it('closes the snackbar when the query recovers', () => {
    const { rerender } = setup(FAILED);
    expect(closeSnackbar).not.toHaveBeenCalled();

    rerender(RECOVERED);

    expect(closeSnackbar).toHaveBeenCalledTimes(1);
  });

  it('closes the snackbar when the component unmounts', () => {
    const { unmount } = setup(FAILED);

    unmount();

    expect(closeSnackbar).toHaveBeenCalledTimes(1);
  });
});
