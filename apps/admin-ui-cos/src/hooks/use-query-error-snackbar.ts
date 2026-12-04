/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type CreateSnackbarFnArgs, useSnackbar } from '@zextras/ui-components';
import type { TFunction } from 'i18next';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

type UseQueryErrorSnackbarOptions = {
	/** Custom label used when the error carries no message */
	fallback?: string;
};

function resolveErrorLabel(error: unknown, t: TFunction, fallback?: string): string {
	const message = typeof error === 'string' ? error : (error as Error | undefined)?.message;
	if (!message) {
		return (
			fallback ?? t('label.something_wrong_error_msg', 'Something went wrong. Please try again.')
		);
	}
	return message;
}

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

/**
 * Shows an error snackbar whenever `error` becomes truthy, and closes it when the error clears
 * (e.g. the query recovers) or the component unmounts: error snackbars never auto-hide.
 */
export function useQueryErrorSnackbar(
	error: unknown,
	options?: UseQueryErrorSnackbarOptions,
): void {
	const [t] = useTranslation();
	const createSnackbar = useSnackbar();
	const fallback = options?.fallback;

	useEffect(() => {
		if (!error) {
			return undefined;
		}
		return createSnackbar(buildErrorSnackbarArgs(error, t, { fallback }));
	}, [error, createSnackbar, t, fallback]);
}
