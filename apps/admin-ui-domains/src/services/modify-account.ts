/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { soapFetch } from '@zextras/ui-shared';

 
const MULTI_VALUED_ATTRS = new Set([
	'zimbraMailForwardingAddress',
	'zimbraPrefCalendarForwardInvitesTo',
	'zimbraAllowFromAddress'
]);

/**
 * SOAP attribute list for a Modify*Request: multi-valued attributes, held in
 * the form as a ", "-joined string, become one entry per value.
 */
type ModifyAttr = { n: string; _content: string };

export function toModifyAttrList(modifiedData: Record<string, any>): Array<ModifyAttr> {
	return Object.entries(modifiedData).flatMap(([n, value]): Array<ModifyAttr> =>
		MULTI_VALUED_ATTRS.has(n) && value?.trim()
			? value.split(', ').map((content: string) => ({ n, _content: content }))
			: [{ n, _content: value }]
	);
}

export const modifyAccountRequest = async (id: string, modifiedData: any): Promise<any> =>
	soapFetch(`ModifyAccount`, {
		_jsns: 'urn:zimbraAdmin',
		id,
		a: toModifyAttrList(modifiedData)
	});
