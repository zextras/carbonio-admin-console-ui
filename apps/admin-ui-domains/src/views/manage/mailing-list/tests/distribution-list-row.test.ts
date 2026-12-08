/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, it } from 'vitest';

import {
	flattenDistributionListAttributes,
	getMailStatusBadgeTone,
} from '../distribution-list-row';

describe('flattenDistributionListAttributes', () => {
	it('flattens parsed attributes onto the distribution list row', () => {
		const row = flattenDistributionListAttributes({
			name: 'team@example.com',
			id: 'dl-1',
			dynamic: true,
			a: [
				{ n: 'displayName', _content: 'Team List' },
				{ n: 'zimbraMailStatus', _content: 'enabled' },
				{ n: 'zimbraHideInGal', _content: 'TRUE' },
				{ n: 'description', _content: 'Team mailing list' },
			],
		});

		expect(row).toEqual({
			id: 'dl-1',
			name: 'team@example.com',
			displayName: 'Team List',
			zimbraMailStatus: 'enabled',
			dynamic: true,
			zimbraHideInGal: 'TRUE',
			description: 'Team mailing list',
		});
	});

	it('defaults empty optional fields when attrs are missing', () => {
		const row = flattenDistributionListAttributes({
			name: 'fallback@example.com',
			id: 'dl-fb',
			a: [],
		});

		expect(row.displayName).toBe('');
		expect(row.zimbraMailStatus).toBe('');
		expect(row.dynamic).toBe(false);
		expect(row.zimbraHideInGal).toBe('FALSE');
		expect(row.description).toBe('');
	});
});

describe('getMailStatusBadgeTone', () => {
	it('maps enabled and disabled mail statuses', () => {
		expect(getMailStatusBadgeTone('enabled')).toBe('success');
		expect(getMailStatusBadgeTone('disabled')).toBe('danger');
		expect(getMailStatusBadgeTone('unknown')).toBe('neutral');
	});
});
