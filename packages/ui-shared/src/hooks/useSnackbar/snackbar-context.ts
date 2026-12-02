/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { createContext } from 'react';

type CreateSnackbarFnArgs = {
	/**
	 * Snackbar severity; it decides the behaviour. success/info auto-hide and have no button unless
	 * they carry an action; error/warning stay until dismissed and always show a button.
	 */
	severity?: 'success' | 'info' | 'warning' | 'error';
	/** Snackbar text message */
	label: string;
	/** Optional button; clicking it runs `onClick` and closes the snackbar. */
	action?: {
		label: string;
		onClick: () => void;
	};
};

type CloseSnackbarFn = () => void;
type CreateSnackbarFn = (props: CreateSnackbarFnArgs) => CloseSnackbarFn;

const SnackbarManagerContext = createContext<CreateSnackbarFn | undefined>(undefined);

export {
	type CloseSnackbarFn,
	type CreateSnackbarFn,
	type CreateSnackbarFnArgs,
	SnackbarManagerContext,
};
