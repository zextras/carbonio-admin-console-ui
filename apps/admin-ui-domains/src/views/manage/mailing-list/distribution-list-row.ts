/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { Attribute } from '../../../../types';
import type { AccountListEntry } from '../../../services/use-account-list-directory';
import { attributesToObject } from '../../../utils/attributes';

export type DistributionListRowItem = {
	id: string;
	name: string;
	displayName: string;
	zimbraMailStatus: string;
	dynamic: boolean;
	zimbraHideInGal: string;
	description: string;
};

export function flattenDistributionListAttributes(
	entry: AccountListEntry,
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
