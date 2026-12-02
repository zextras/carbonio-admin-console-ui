/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useSnackbar } from '@zextras/ui-components';
import { useEffect } from 'react';

type ShowErrorSnackbarOptions = {
  label: string;
  onAction?: () => void;
};

/**
 * Shows an error snackbar while the query is failed and idle, and closes it when the query
 * recovers, refetches or the component unmounts: error snackbars never auto-hide.
 */
export function useShowErrorSnackbar(
  query: { isError: boolean; isFetching: boolean },
  options: ShowErrorSnackbarOptions,
): void {
  const createSnackbar = useSnackbar();
  const { label, onAction } = options;
  const hasError = query.isError && !query.isFetching;
  useEffect(() => {
    if (!hasError) {
      return undefined;
    }
    const closeSnackbar = createSnackbar({ severity: 'error', label });
    onAction?.();
    return closeSnackbar;
  }, [hasError, label, createSnackbar, onAction]);
}
