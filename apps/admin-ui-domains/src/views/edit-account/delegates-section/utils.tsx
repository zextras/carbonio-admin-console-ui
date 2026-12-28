/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { type TFunction } from 'i18next';
import { filter } from 'lodash-es';

import {
	MANAGE_NO_SEND,
	READ_MAILS_ONLY,
	SEND_MAILS_ONLY,
	SEND_READ_MAILS,
	SEND_READ_MANAGE_MAILS,
	ZIMBRA_ADMIN_URN,
} from '../../../constants';

export const FOLDER_PERM_READ = 'r';
export const FOLDER_PERM_READ_WRITE = 'rwidx';
export const FOLDER_PERM_MANAGE = 'rwidxa';

/** Folder permission granted by a wizard option; undefined when no folder grant is made. */
export function getFolderPermForRights(rights: string | undefined): string | undefined {
	switch (rights) {
		case READ_MAILS_ONLY:
		case SEND_READ_MAILS:
			return FOLDER_PERM_READ;
		case MANAGE_NO_SEND:
		case SEND_READ_MANAGE_MAILS:
			return FOLDER_PERM_MANAGE;
		default:
			return undefined;
	}
}

/** Whether the wizard option also grants a send right (sendAs / sendOnBehalfOf). */
export function rightsIncludeSend(rights: string | undefined): boolean {
	return (
		rights === SEND_MAILS_ONLY || rights === SEND_READ_MAILS || rights === SEND_READ_MANAGE_MAILS
	);
}

/**
 * Wizard option matching a stored delegation. Grants with the administer
 * permission `a` map to the manage options; any other folder grant (`r`, or
 * `rwidx` from the simplified view) maps to the non-manage options.
 */
export function getRightsFromGrant(
	perm: string | undefined,
	hasSendRight: boolean,
): string {
	if (perm === undefined) {
		return SEND_MAILS_ONLY;
	}
	if (perm.includes('a')) {
		return hasSendRight ? SEND_READ_MANAGE_MAILS : MANAGE_NO_SEND;
	}
	return hasSendRight ? SEND_READ_MAILS : READ_MAILS_ONLY;
}

export type DelegateIdentity = {
	grantee?: Array<{ id: string; name: string; type: string }>;
	right?: Array<{ _content: string }>;
	folder?: Array<{ id: string; zid: string; perm: string }>;
};

export type DelegateRow = {
	id: string;
	columns: Array<React.ReactElement>;
	sendRights: boolean;
	readFolder: boolean;
	writeFolder: boolean;
	identity: DelegateIdentity;
	clickable: boolean;
};

/** Table rows for a delegate identity, with derived right flags used by the simplified view filters. */
export function buildDelegateRows(identities: Array<DelegateIdentity>): Array<DelegateRow> {
	return (identities ?? []).map((item) => {
		const grantee = item?.grantee?.[0];
		return {
			id: grantee?.id ?? '',
			columns: [
				<ds-text as="span" size="medium" weight="light" key={`${grantee?.id}-name`} color="gray0">
					{grantee?.name || ' '}
				</ds-text>,
				<ds-text as="span" size="medium" weight="light" key={`${grantee?.id}-type`} color="gray0">
					{grantee?.type === 'usr' ? 'Single User' : 'Group'}
				</ds-text>,
				<ds-text as="span" size="medium" weight="light" key={`${grantee?.id}-rights`} color="gray0">
					{item?.right?.[0]?._content === 'sendAs' ? 'Send As' : ''}
					{item?.right?.[0]?._content === 'sendOnBehalfOf' ? 'Send on Behalf Of' : ''}
				</ds-text>,
				<ds-text as="span" size="medium" weight="light" key={`${grantee?.id}-sharing`} color="gray0">
					{item?.folder?.some((ele) => ele.perm.includes('r') && !ele.perm.includes('w'))
						? 'Read'
						: ' '}
					{item?.folder?.some((ele) => ele.perm.includes('w') && !ele.perm.includes('a'))
							? 'Read, Write'
							: ' '}
						{item?.folder?.some((ele) => ele.perm.includes('a')) ? 'Read, Write, Manage' : ' '}
				</ds-text>,
			],
			sendRights: !!(
				item?.right?.[0]?._content === 'sendAs' ||
				item?.right?.[0]?._content === 'sendOnBehalfOf'
			),
			readFolder: !!item?.folder?.some((ele) => ele.perm.includes('r')),
			writeFolder: !!item?.folder?.some((ele) => ele.perm.includes('w')),
			identity: item,
			clickable: true,
		};
	});
}

/** Combined account + distribution-list LDAP filter for the delegates chip search. */
export function buildDelegateSearchQuery(search: string): string {
	if (search.length < 2) {
		return '';
	}
	return `(|(&(objectClass=zimbraAccount)(zimbraMailDeliveryAddress=*${search}*))(&(objectClass=zimbraDistributionList)(mail=*${search}*)))`;
}

/** ChipInput options from a raw SearchDirectory response; the edited account is excluded. */
export function parseDelegateDirectoryOptions(
	res: any,
	selfId: string | undefined,
): Array<{ id: string; label: string; type: string; ele: any }> {
	const options: Array<{ id: string; label: string; type: string; ele: any }> = [];
	(res?.account ?? []).forEach((entry: any) => {
		if (entry.id !== selfId) {
			options.push({ id: entry.id, label: entry.name, type: 'usr', ele: entry });
		}
	});
	(res?.dl ?? []).forEach((entry: any) => {
		options.push({ id: entry.id, label: entry.name, type: 'grp', ele: entry });
	});
	return options;
}

type DelegateOption = { label?: string };

/**
 * Accounts the simplified view grants rights to: one per chip, in chip order,
 * taken from the accounts already selected or from the current search results.
 * Chips matching neither (free-typed text) are left out.
 */
export function selectedDelegateOptions<T extends DelegateOption>(
	chips: Array<DelegateOption>,
	selected: Array<T>,
	options: Array<T>,
): Array<T> {
	return chips.flatMap((chip) => {
		const match =
			selected.find((item) => item.label === chip.label) ??
			options.find((item) => item.label === chip.label);
		return match ? [match] : [];
	});
}

export type DelegateTarget = {
	targetName: string;
	granteeType: string;
	granteeName: string;
	right: string;
};

/** SOAP GrantRight/RevokeRight envelope for an admin right (sendAs / sendOnBehalfOf). */
export function buildAdminRightEnvelope(target: DelegateTarget): any {
	return {
		_jsns: ZIMBRA_ADMIN_URN,
		target: { _content: target.targetName, type: 'account', by: 'name' },
		grantee: { by: 'name', type: target.granteeType, _content: target.granteeName },
		right: { _content: target.right },
	};
}

/** SOAP FolderAction envelope granting folder permissions. */
export function buildFolderGrant(params: {
	folderIds: string;
	granteeType: string;
	granteeName: string;
	perm: string;
}): any {
	return {
		_jsns: 'urn:zimbraMail',
		action: {
			op: 'grant',
			id: params.folderIds,
			grant: {
				perm: params.perm,
				gt: params.granteeType,
				d: params.granteeName,
				pw: '',
			},
		},
	};
}

/** SOAP FolderAction envelope revoking a folder grant. */
export function buildFolderRevoke(folder: { id: string; zid: string }): any {
	return {
		_jsns: 'urn:zimbraMail',
		action: { op: '!grant', id: folder.id, zid: folder.zid },
	};
}

/** What the add-delegate wizard holds for the delegate being added or edited. */
export type DelegateDraft = {
	grantee?: Array<{ name: string; type: string }>;
	right?: Array<{ _content: string }>;
	delegeteRights?: string;
};

export type DelegateSaveBatch = {
	RevokeRightRequest: Array<any>;
	GrantRightRequest: Array<any>;
	FolderActionRequest: Array<any>;
};

const SEND_RIGHTS = new Set(['sendAs', 'sendOnBehalfOf']);
const ALL_FOLDERS_ID = '1';

/** First wizard step: an account or group is picked, with its type. */
export function isDelegateChosen(draft: DelegateDraft): boolean {
	return !!draft.grantee?.[0]?.name && !!draft.grantee?.[0]?.type;
}

/**
 * Second wizard step: a rights option is chosen, with a sending mode when it
 * sends. The options that read mail share all folders, so there is no folder
 * choice to make.
 */
export function isDelegateRightsComplete(draft: DelegateDraft): boolean {
	if (!draft.delegeteRights) {
		return false;
	}
	return (
		!rightsIncludeSend(draft.delegeteRights) || SEND_RIGHTS.has(draft.right?.[0]?._content ?? '')
	);
}

/** Snackbar for a delegate change the server refused: its reason, or a generic message. */
export function delegateErrorSnackbar(
	t: TFunction,
	error: Error,
): { severity: 'error'; label: string } {
	return {
		severity: 'error',
		label:
			error.message.length > 0
				? error.message
				: t('label.something_wrong_error_msg', 'Something went wrong. Please try again.'),
	};
}

/** Whether a batch has no request to send. */
export function isEmptyBatch(batch: Record<string, Array<unknown>>): boolean {
	return Object.values(batch).every((requests) => requests.length === 0);
}

/**
 * Folder permission to grant for the draft. When an edited delegate keeps the
 * rights option it was opened with, its stored permission is kept (a `rwidx`
 * grant from the simplified view stays `rwidx`).
 */
function draftFolderPerm(
	original: DelegateIdentity | undefined,
	draft: DelegateDraft,
): string | undefined {
	const storedPerm = original?.folder?.[0]?.perm;
	const storedRights = original && getRightsFromGrant(storedPerm, !!original.right?.length);
	if (storedPerm && storedRights === draft.delegeteRights) {
		return storedPerm;
	}
	return getFolderPermForRights(draft.delegeteRights);
}

/**
 * One batch that turns the stored delegate (none when adding) into the draft:
 * only the rights that change are revoked or granted, so the request never
 * revokes what it grants.
 */
export function buildDelegateSaveBatch(params: {
	original: DelegateIdentity | undefined;
	draft: DelegateDraft;
	targetName: string;
}): DelegateSaveBatch {
	const { original, draft, targetName } = params;
	const granteeName = draft.grantee?.[0]?.name ?? '';
	const granteeType = draft.grantee?.[0]?.type ?? '';
	const batch: DelegateSaveBatch = {
		RevokeRightRequest: [],
		GrantRightRequest: [],
		FolderActionRequest: [],
	};

	const storedRight = original?.right?.[0]?._content;
	const draftRight = rightsIncludeSend(draft.delegeteRights) ? draft.right?.[0]?._content : undefined;
	if (storedRight !== draftRight) {
		if (storedRight) {
			batch.RevokeRightRequest.push(
				buildAdminRightEnvelope({ targetName, granteeType, granteeName, right: storedRight }),
			);
		}
		if (draftRight) {
			batch.GrantRightRequest.push(
				buildAdminRightEnvelope({ targetName, granteeType, granteeName, right: draftRight }),
			);
		}
	}

	// Delegates read all folders: the grant is on the root folder, inherited by
	// every folder. Grants the delegate has elsewhere, or no longer needs, go.
	const perm = draftFolderPerm(original, draft);
	(original?.folder ?? [])
		.filter((folder) => !perm || folder.id !== ALL_FOLDERS_ID)
		.forEach((folder) => batch.FolderActionRequest.push(buildFolderRevoke(folder)));
	const unchanged = original?.folder?.some(
		(folder) => folder.id === ALL_FOLDERS_ID && folder.perm === perm,
	);
	if (perm && !unchanged) {
		batch.FolderActionRequest.push(
			buildFolderGrant({ folderIds: ALL_FOLDERS_ID, granteeType, granteeName, perm }),
		);
	}

	return batch;
}

export type SimplifiedRightsChecks = {
	sendRightCheck: boolean;
	sendBehalfRightCheck: boolean;
	readWriteRightCheck: boolean;
	readRightCheck: boolean;
};

/** The one read right and the one send right chosen in the simplified view. */
export type ReadRight = 'none' | 'readWrite' | 'readOnly';
export type SendRight = 'none' | 'sendAs' | 'sendOnBehalf';

export function toSimplifiedRightsChecks(read: ReadRight, send: SendRight): SimplifiedRightsChecks {
	return {
		readRightCheck: read === 'readOnly',
		readWriteRightCheck: read === 'readWrite',
		sendRightCheck: send === 'sendAs',
		sendBehalfRightCheck: send === 'sendOnBehalf',
	};
}

/**
 * Grant batch for the simplified view: the send right (revoking the other send
 * right when the account has it, since a delegate has one of the two) and the
 * folder grants.
 */
export function buildSimplifiedGrantBatch(
	selected: Array<any>,
	checks: SimplifiedRightsChecks,
	targetName: string,
	identities: Array<DelegateIdentity>,
): { revokeUsrRigths: any[]; grantUsrRigths: any[]; folderUsrRights: any[] } {
	const revokeUsrRigths: any[] = [];
	const grantUsrRigths: any[] = [];
	const folderUsrRights: any[] = [];

	selected?.forEach((item: any) => {
		if (checks.sendRightCheck || checks.sendBehalfRightCheck) {
			const right = checks.sendRightCheck ? 'sendAs' : 'sendOnBehalfOf';
			const otherRight = checks.sendRightCheck ? 'sendOnBehalfOf' : 'sendAs';
			const target = { targetName, granteeType: item.type, granteeName: item?.ele?.name, right };
			const hasOtherRight = identities.some(
				(identity) =>
					identity.grantee?.[0]?.name === target.granteeName &&
					identity.right?.some((granted) => granted._content === otherRight),
			);
			if (hasOtherRight) {
				revokeUsrRigths.push(buildAdminRightEnvelope({ ...target, right: otherRight }));
			}
			grantUsrRigths.push(buildAdminRightEnvelope(target));
		}
		if (checks.readWriteRightCheck || checks.readRightCheck) {
			folderUsrRights.push(
				buildFolderGrant({
					folderIds: '1',
					granteeType: item?.type,
					granteeName: item?.ele?.name,
					perm: checks.readWriteRightCheck ? FOLDER_PERM_READ_WRITE : FOLDER_PERM_READ,
				}),
			);
		}
	});

	return { revokeUsrRigths, grantUsrRigths, folderUsrRights };
}

/** Revoke batch for the simplified view tables, scoped by rights type. */
export function buildSimplifiedRevokeBatch(
	selectedDelegates: Array<any>,
	rightsType: string,
	targetName: string,
): { revokeUsrRigths: any[]; folderUsrRights: any[] } {
	const revokeUsrRigths: any[] = [];
	const folderUsrRights: any[] = [];

	selectedDelegates.forEach((selectedDelegate: any) => {
		if (selectedDelegate) {
			if (
				(rightsType === 'readWrite' || rightsType === 'read') &&
				selectedDelegate?.folder?.length
			) {
				selectedDelegate.folder.forEach((ele: any) => {
					folderUsrRights.push(buildFolderRevoke(ele));
				});
			}
			if (rightsType === 'send' && selectedDelegate?.right?.[0]?._content) {
				revokeUsrRigths.push(
					buildAdminRightEnvelope({
						targetName,
						granteeType: selectedDelegate?.grantee?.[0]?.type,
						granteeName: selectedDelegate?.grantee?.[0]?.name,
						right: selectedDelegate?.right?.[0]?._content,
					}),
				);
			}
		}
	});

	return { revokeUsrRigths, folderUsrRights };
}

export type DelegateRightsType = 'readWrite' | 'read' | 'send';

type RightsSelectionSpec = {
	/** lodash-style filter over the derived rows for "remove all". */
	allFilter: Partial<{ writeFolder: boolean; readFolder: boolean; sendRights: boolean }>;
};

const RIGHTS_SELECTION_SPECS: Record<DelegateRightsType, RightsSelectionSpec> = {
	readWrite: { allFilter: { writeFolder: true, readFolder: true } },
	read: { allFilter: { writeFolder: false, readFolder: true } },
	send: { allFilter: { sendRights: true } },
};

/**
 * Identities selected for a simplified-view removal: the single selection of
 * the matching table when `single` is true, otherwise every row matching the
 * rights type.
 */
export function selectDelegatesForRemoval(
	rightsType: DelegateRightsType,
	single: boolean,
	selectedRowId: string | undefined,
	identitiesList: Array<DelegateIdentity>,
	identityRows: Array<DelegateRow>,
): Array<DelegateIdentity> {
	if (single && selectedRowId) {
		const found = identitiesList.find((o) => o?.grantee?.[0].id === selectedRowId);
		return found ? [found] : [];
	}
	return (
		filter(identityRows, RIGHTS_SELECTION_SPECS[rightsType].allFilter) as Array<DelegateRow>
	).map((row) => row.identity);
}
