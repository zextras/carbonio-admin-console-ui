/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

type Attribute = {
	n: string;
	_content: string;
};

export type CosRowItem = {
	id: string;
	name: string;
	zimbraCosType: string;
	zimbraCosStatus: string;
	zimbraCosName: string;
	zimbraId: string;
	description: string;
};

function attributesToObject(attributes: Array<Attribute>): Record<string, string> {
	const map: Record<string, string> = {};
	attributes.forEach((attr) => {
		map[attr.n] = attr._content;
	});
	return map;
}

export function flattenCosAttributes(entry: {
	id: string;
	name: string;
	a?: Array<Attribute>;
}): CosRowItem {
	const map = attributesToObject(entry.a ?? []);
	return {
		id: entry.id,
		name: entry.name,
		zimbraCosType: map.zimbraCosType ?? '',
		zimbraCosStatus: map.zimbraCosStatus ?? 'active',
		zimbraCosName: map.zimbraCosName ?? map.cn ?? entry.name,
		zimbraId: map.zimbraId ?? entry.id,
		description: map.description ?? '',
	};
}
