/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type SendTab = 'sendAs' | 'sendTo';

/**
 * Italian labels of the "send as" and "send to" tabs. They are provided by the app itself instead
 * of the translation files; every other locale keeps going through the regular translations.
 */
const ITALIAN_SEND_TAB_LABELS: Record<SendTab, string> = {
	sendAs: 'Delegati',
	sendTo: 'Permessi invio',
};

/**
 * Label of a send tab when the admin's language is Italian, `undefined` for any other language so
 * the caller falls back to its regular `t(...)` text.
 */
export function getItalianSendTabLabel(
	language: string | undefined,
	tab: SendTab,
): string | undefined {
	if (!language?.toLowerCase().startsWith('it')) {
		return undefined;
	}
	return ITALIAN_SEND_TAB_LABELS[tab];
}
