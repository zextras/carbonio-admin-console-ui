/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, it } from 'vitest';

import { flattenCosAttributes } from '../cos-list-row';

describe('flattenCosAttributes', () => {
	it('flattens parsed attributes onto the COS row', () => {
		const row = flattenCosAttributes({
			name: 'default',
			id: 'cos-1',
			a: [
				{ n: 'description', _content: 'Default class of service' },
				{ n: 'zimbraId', _content: 'cos-1' },
			],
		});

		expect(row).toMatchObject({
			id: 'cos-1',
			name: 'default',
			description: 'Default class of service',
			zimbraId: 'cos-1',
		});
	});

	it('defaults empty optional fields when attrs are missing', () => {
		const row = flattenCosAttributes({ name: 'fallback', id: 'cos-fb', a: [] });

		expect(row.description).toBe('');
		expect(row.zimbraId).toBe('cos-fb');
	});
});
