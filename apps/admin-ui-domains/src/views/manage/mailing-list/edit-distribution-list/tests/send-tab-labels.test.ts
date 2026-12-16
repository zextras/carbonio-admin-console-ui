/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import { getItalianSendTabLabel } from '../send-tab-labels';

describe('getItalianSendTabLabel', () => {
	it('should give each send tab its own Italian label', () => {
		expect(getItalianSendTabLabel('it', 'sendAs')).toBe('Delegati');
		expect(getItalianSendTabLabel('it', 'sendTo')).toBe('Permessi invio');
	});

	it('should match regional Italian codes', () => {
		expect(getItalianSendTabLabel('it-IT', 'sendAs')).toBeDefined();
		expect(getItalianSendTabLabel('it_IT', 'sendTo')).toBeDefined();
	});

	it('should return undefined for any other language so the regular translation is used', () => {
		expect(getItalianSendTabLabel('en', 'sendAs')).toBeUndefined();
		expect(getItalianSendTabLabel('fr', 'sendTo')).toBeUndefined();
		expect(getItalianSendTabLabel(undefined, 'sendAs')).toBeUndefined();
	});
});
