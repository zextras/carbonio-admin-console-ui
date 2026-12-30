/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type BackupAccountItem, getBackupAccounts } from '@zextras/ui-shared';

/** One row of the Restore Account list, with the backup API fields read as their real types. */
export type BackupAccountRow = {
	id: string;
	name: string;
	serverName: string;
	status: string;
	creationTimestamp?: number;
	deletedTimestamp?: number;
};

export const backupAccountsQueryKeys = {
	all: ['backup-accounts'] as const,
	list: (domainName: string | undefined, filter: string, page: number, pageSize: number) =>
		[...backupAccountsQueryKeys.all, domainName, filter, page, pageSize] as const,
};

type UseBackupAccountsParams = {
	domainName: string | undefined;
	filter: string;
	page: number;
	pageSize: number;
};

function readString(value: unknown): string {
	return typeof value === 'string' ? value : '';
}

function readNumber(value: unknown): number | undefined {
	return typeof value === 'number' ? value : undefined;
}

export function toBackupAccountRow(item: BackupAccountItem): BackupAccountRow {
	return {
		id: readString(item.id),
		name: readString(item.name),
		serverName: readString(item.serverName),
		status: readString(item.status),
		creationTimestamp: readNumber(item.creationTimestamp),
		deletedTimestamp: readNumber(item.deletedTimestamp),
	};
}

/**
 * Backup (deleted) accounts of a domain for the Restore Account picker.
 * `getBackupAccounts` reports only `maxPage`, so the total is estimated as
 * `maxPage * pageSize`. Previous results stay visible while the next page or
 * search resolves.
 */
export const useBackupAccounts = ({
	domainName,
	filter,
	page,
	pageSize,
}: UseBackupAccountsParams) =>
	useQuery({
		queryKey: backupAccountsQueryKeys.list(domainName, filter, page, pageSize),
		queryFn: () =>
			getBackupAccounts({
				page,
				pageSize,
				domains: domainName ?? '',
				filter,
			}),
		select: (data) => ({
			accounts: data.accounts.map(toBackupAccountRow),
			total: data.maxPage * pageSize,
			allServerError: data.allServerError,
		}),
		placeholderData: keepPreviousData,
		retry: 1,
	});
