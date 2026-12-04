/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { soapFetch } from '../network/fetch';

export type GetCosListParams = {
	searchKeyWord?: string;
	/** Full LDAP query string; when set, replaces keyword-based `(|(cn=*…*))` building. */
	query?: string;
	limit?: number;
	offset?: number;
	sortBy?: string;
	/** `'asc'` / `'1'` ascending, `'desc'` / `'0'` descending. Default ascending. */
	sortAscending?: string;
	attrs?: string;
};

function resolveSortAscending(value: string | undefined): string {
	if (value === undefined || value === '' || value === 'asc' || value === '1') {
		return '1';
	}
	return '0';
}

function resolveLdapQuery(params: GetCosListParams): string {
	if (params.query !== undefined) {
		return params.query;
	}
	if (params.searchKeyWord && params.searchKeyWord !== '') {
		return `(|(cn=*${params.searchKeyWord}*))`;
	}
	return '';
}

/**
 * SearchDirectory for COSes. Accepts either a keyword string (legacy positional
 * callers) or a params object. Keyword form builds `(|(cn=*keyword*))`.
 */
export const getCosList = async <T = unknown>(
	searchKeyWordOrParams: string | GetCosListParams = '',
	limit?: number,
	offset?: number,
): Promise<T> => {
	const params: GetCosListParams =
		typeof searchKeyWordOrParams === 'string'
			? { searchKeyWord: searchKeyWordOrParams, limit, offset }
			: searchKeyWordOrParams;

	return soapFetch(`SearchDirectory`, {
		method: 'POST',
		credentials: 'include',
		headers: {
			'Content-Type': 'application/json',
		},
		_jsns: 'urn:zimbraAdmin',
		limit: params.limit ?? 50,
		offset: params.offset ?? 0,
		sortBy: params.sortBy ?? 'cn',
		sortAscending: resolveSortAscending(params.sortAscending),
		applyCos: 'false',
		applyConfig: 'false',
		attrs: params.attrs ?? 'cn,description',
		types: 'coses',
		query: {
			_content: resolveLdapQuery(params),
		},
	});
};
