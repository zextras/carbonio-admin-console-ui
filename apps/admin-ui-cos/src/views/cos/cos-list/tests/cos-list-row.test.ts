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
				{ n: 'zimbraCosStatus', _content: 'active' },
				{ n: 'zimbraCosType', _content: 'user' },
				{ n: 'description', _content: 'Default class of service' },
				{ n: 'cn', _content: 'default' },
			],
		});

		expect(row).toMatchObject({
			id: 'cos-1',
			name: 'default',
			zimbraCosStatus: 'active',
			zimbraCosType: 'user',
			description: 'Default class of service',
			zimbraCosName: 'default',
		});
	});

	it('defaults status to active and empty optional fields when attrs are missing', () => {
		const row = flattenCosAttributes({ name: 'fallback', id: 'cos-fb', a: [] });

		expect(row.zimbraCosStatus).toBe('active');
		expect(row.description).toBe('');
		expect(row.zimbraCosName).toBe('fallback');
		expect(row.zimbraId).toBe('cos-fb');
	});
});
