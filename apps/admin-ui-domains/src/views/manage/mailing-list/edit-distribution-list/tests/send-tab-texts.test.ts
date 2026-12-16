/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { describe, expect, it } from 'vitest';

import { getItalianSendTabText } from '../send-tab-texts';

describe('getItalianSendTabText', () => {
	it('should give each send tab its own Italian label', () => {
		expect(getItalianSendTabText('it', 'domain.distributionList.sendAs')).toBe('Delegati');
		expect(getItalianSendTabText('it', 'domain.distributionList.sendTo')).toBe('Permessi invio');
	});

	it('should keep the Trans placeholders of the remove sender message', () => {
		const message = getItalianSendTabText(
			'it',
			'domain.distributionList.sendAs.removeAuthorizedSenderMsg',
		);

		expect(message).toContain('<bold>{{name}}</bold>');
		expect(message).toContain('<bold>{{permission}}</bold>');
	});

	it('should match regional Italian codes', () => {
		expect(getItalianSendTabText('it-IT', 'domain.distributionList.sendAs.sendAs')).toBe(
			'Invia come',
		);
		expect(getItalianSendTabText('it_IT', 'domain.distributionList.sendAs.sendAs')).toBe(
			'Invia come',
		);
	});

	it('should return undefined for any other language so the regular translation is used', () => {
		expect(getItalianSendTabText('en', 'domain.distributionList.sendAs.sendAs')).toBeUndefined();
		expect(getItalianSendTabText('fr', 'domain.distributionList.sendTo')).toBeUndefined();
		expect(getItalianSendTabText(undefined, 'domain.distributionList.sendAs')).toBeUndefined();
	});

	it('should return undefined for a key that is not hardcoded so it.json is used', () => {
		expect(getItalianSendTabText('it', 'label.account')).toBeUndefined();
		expect(
			getItalianSendTabText('it', 'account_details.send_on_behalf_of_check'),
		).toBeUndefined();
	});
});
