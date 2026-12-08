/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { StatusBadgeTone } from '@zextras/ui-components';

import type { DistributionListDirectoryEntry } from '../../../services/use-distribution-list-directory';

type Attribute = {
	n: string;
	_content: string;
};

export type DistributionListRowItem = {
	id: string;
	name: string;
	displayName: string;
	zimbraMailStatus: string;
	dynamic: boolean;
	zimbraHideInGal: string;
	description: string;
};

function attributesToObject(attributes: Array<Attribute>): Record<string, string> {
	const map: Record<string, string> = {};
	attributes.forEach((attr) => {
		map[attr.n] = attr._content;
	});
	return map;
}

export function flattenDistributionListAttributes(
	entry: DistributionListDirectoryEntry,
): DistributionListRowItem {
	const map = attributesToObject((entry.a as Array<Attribute> | undefined) ?? []);
	return {
		id: entry.id,
		name: entry.name,
		displayName: map.displayName ?? '',
		zimbraMailStatus: map.zimbraMailStatus ?? '',
		dynamic: Boolean(entry.dynamic),
		zimbraHideInGal: map.zimbraHideInGal ?? 'FALSE',
		description: map.description ?? '',
	};
}

export function getMailStatusBadgeTone(status: string): StatusBadgeTone {
	if (status === 'enabled') {
		return 'success';
	}
	if (status === 'disabled') {
		return 'danger';
	}
	return 'neutral';
}
