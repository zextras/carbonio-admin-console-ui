/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import { getItalianSendOptionText } from '../send-option-texts';

describe('getItalianSendOptionText', () => {
	it('should give each send option its own Italian description with the target email', () => {
		const sendAs = getItalianSendOptionText('it', 'sendAs', 'jane@example.com');
		const onBehalf = getItalianSendOptionText('it', 'sendOnBehalfOf', 'jane@example.com');

		expect(sendAs).toBe('Invia come (i destinatari vedranno jane@example.com come unico mittente)');
		expect(onBehalf).toContain('Invia per conto di');
		expect(onBehalf).toContain('jane@example.com');
		expect(sendAs).not.toBe(onBehalf);
	});

	it('should match regional Italian codes', () => {
		expect(getItalianSendOptionText('it-IT', 'sendAs', 'a@b.c')).toBeDefined();
		expect(getItalianSendOptionText('it_IT', 'sendAs', 'a@b.c')).toBeDefined();
	});

	it('should return undefined for any other language so the regular translation is used', () => {
		expect(getItalianSendOptionText('en', 'sendAs', 'a@b.c')).toBeUndefined();
		expect(getItalianSendOptionText('fr', 'sendOnBehalfOf', 'a@b.c')).toBeUndefined();
		expect(getItalianSendOptionText(undefined, 'sendAs', 'a@b.c')).toBeUndefined();
	});
});
