/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import {
  type CreateSnackbarFn,
  type CreateSnackbarFnArgs,
  useSnackbar,
} from '@zextras/ui-components';
import type { TFunction } from 'i18next';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { resolveErrorLabel } from '../utils/generate-snackbar-error';

type UseQueryErrorSnackbarOptions = {
  /** Custom label used when the error carries no message */
  fallback?: string;
};

function buildErrorSnackbarArgs(
  error: unknown,
  t: TFunction,
  options: UseQueryErrorSnackbarOptions,
): CreateSnackbarFnArgs {
  return {
    severity: 'error',
    label: resolveErrorLabel(error, t, options.fallback),
  };
}

function showErrorSnackbar(
  error: unknown,
  createSnackbar: CreateSnackbarFn,
  t: TFunction,
  options: UseQueryErrorSnackbarOptions,
): void {
  if (!error) {
    return;
  }
  createSnackbar(buildErrorSnackbarArgs(error, t, options));
}

/**
 * Shows an error snackbar whenever `error` becomes truthy.
 */
export function useQueryErrorSnackbar(
  error: unknown,
  options?: UseQueryErrorSnackbarOptions,
): void {
  const [t] = useTranslation();
  const createSnackbar = useSnackbar();
  const fallback = options?.fallback;

  useEffect(() => {
    showErrorSnackbar(error, createSnackbar, t, { fallback });
  }, [error, createSnackbar, t, fallback]);
}
