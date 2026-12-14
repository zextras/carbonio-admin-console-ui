/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

export type SendRight = 'sendAs' | 'sendOnBehalfOf';

/**
 * The translated Italian descriptions used the same "questo indirizzo come mittente" wording for
 * both send options. Until the translation files are corrected, the Italian admin gets these
 * texts from the app itself; every other locale keeps going through the regular translations.
 */
const ITALIAN_SEND_OPTION_TEXTS: Record<SendRight, string> = {
	sendAs: 'Invia come (i destinatari vedranno {{targetEmail}} come unico mittente)',
	sendOnBehalfOf:
		'Invia per conto di (i destinatari vedranno il delegato come mittente, per conto di {{targetEmail}})',
};

/**
 * Description of a send option when the admin's language is Italian, `undefined` for any other
 * language so the caller falls back to its regular `t(...)` text.
 */
export function getItalianSendOptionText(
	language: string | undefined,
	right: SendRight,
	targetEmail: string | undefined,
): string | undefined {
	if (!language?.toLowerCase().startsWith('it')) {
		return undefined;
	}
	return ITALIAN_SEND_OPTION_TEXTS[right].replaceAll('{{targetEmail}}', targetEmail ?? '');
}
