/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import {
	Button,
	ChipInput,
	ChipInputProps,
	CustomChip,
	Radio,
	RadioGroup,
	useSnackbar,
} from '@zextras/ui-components';
import { useDebouncedValue } from '@zextras/ui-shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAccountListDirectory } from '../../../services/use-account-list-directory';
import { useBatchDelegates } from '../../../services/use-batch-delegates';
import { isValidEmail } from '../../utility/utils';
import { useAccountForm } from '../account-form-context';
import styles from './simplified-rights-actions.module.css';
import {
	buildDelegateSearchQuery,
	buildSimplifiedGrantBatch,
	delegateErrorSnackbar,
	isEmptyBatch,
	parseDelegateDirectoryOptions,
	type ReadRight,
	selectedDelegateOptions,
	type SendRight,
	toSimplifiedRightsChecks,
} from './utils';

const DELEGATE_SEARCH_ATTRS =
	'displayName,zimbraId,zimbraAliasTargetId,cn,sn,zimbraMailHost,uid,zimbraCOSId,zimbraAccountStatus,zimbraLastLogonTimestamp,description,zimbraIsSystemAccount,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraAuthTokenValidityValue,zimbraIsExternalVirtualAccount,zimbraMailStatus,zimbraIsAdminGroup,zimbraCalResType,zimbraDomainType,zimbraDomainName,zimbraDomainStatus,zimbraIsDelegatedAdminAccount,zimbraIsAdminAccount,zimbraIsSystemResource,zimbraIsSystemAccount,zimbraIsExternalVirtualAccount,zimbraCreateTimestamp,zimbraLastLogonTimestamp,zimbraMailQuota,zimbraNotes,mail';

type SimplifiedRightsActionsProps = {
	refetchGrants: () => void;
};

export const SimplifiedRightsActions = ({ refetchGrants }: SimplifiedRightsActionsProps) => {
	const [t] = useTranslation();
	const createSnackbar = useSnackbar();
	const { form, identitiesList } = useAccountForm();
	const accountDetail = useSelector(form.store, (s) => s.values as Record<string, any>);

	const [selectedAccounts, setSelectedAccounts] = useState<any>([]);
	const [simpleSelectedList, setSimpleSelectedList] = useState<any>([]);
	const [readRight, setReadRight] = useState<ReadRight>('none');
	const [sendRight, setSendRight] = useState<SendRight>('none');
	const [searchText, setSearchText] = useState('');

	const debouncedSearch = useDebouncedValue(searchText, 700);
	const searchQuery = buildDelegateSearchQuery(debouncedSearch ?? '');

	const { data: searchResults = [], isPlaceholderData } = useAccountListDirectory(
		{
			attr: DELEGATE_SEARCH_ATTRS,
			type: 'distributionlists,accounts',
			domainName: '',
			query: searchQuery,
			offset: 0,
			limit: 10,
			select: (res: any) => parseDelegateDirectoryOptions(res, accountDetail?.zimbraId),
		},
		searchQuery.length > 2,
	);
	// ChipInput opens its suggestions when the options go from empty to non-empty,
	// so they are emptied after each pick and while the results of an earlier search
	// are kept on screen: every new search opens them again.
	const options = searchText && !isPlaceholderData ? searchResults : [];

	const batchDelegates = useBatchDelegates(accountDetail?.zimbraId);

	const filterOptions = ({ textContent }: { textContent: string | null }): void => {
		setSearchText(textContent ?? '');
	};

	const resetSelection = (): void => {
		setSelectedAccounts([]);
		setSimpleSelectedList([]);
		setReadRight('none');
		setSendRight('none');
	};

	const addAccountGroupRights = (): void => {
		const { revokeUsrRigths, grantUsrRigths, folderUsrRights } = buildSimplifiedGrantBatch(
			simpleSelectedList,
			toSimplifiedRightsChecks(readRight, sendRight),
			accountDetail?.zimbraMailDeliveryAddress,
			identitiesList,
		);
		const batch = {
			RevokeRightRequest: revokeUsrRigths,
			GrantRightRequest: grantUsrRigths,
			FolderActionRequest: folderUsrRights,
		};
		// Chips typed by hand that match no account grant nothing.
		if (isEmptyBatch(batch)) {
			return;
		}

		batchDelegates.mutate(
			{
				reqObject: { ...batch, _jsns: 'urn:zimbra' },
				otherAccount: accountDetail?.zimbraMailDeliveryAddress,
			},
			{
				onSuccess: (): void => {
					resetSelection();
					createSnackbar({
						severity: 'success',
						label: t(
							'account_details.delegate_created_successfully',
							'Delegate`s rights created successfully',
						),
					});
				},
				onError: (error): void => {
					createSnackbar(delegateErrorSnackbar(t, error));
				},
				onSettled: (): void => {
					refetchGrants();
				},
			},
		);
	};

	return (
		<>
			<div className="w-full">
				<ChipInput
					placeholder={t(
						'account_details.start_typing_account',
						'Start typing an Account / Group to add it to the rights',
					)}
					options={options}
					disableOptions
					background="gray5"
					bottomBorderColor="gray3"
					onInputType={filterOptions as NonNullable<ChipInputProps['onInputType']>}
					value={selectedAccounts}
					onChange={(contacts: Array<any>): void => {
						setSimpleSelectedList(selectedDelegateOptions(contacts, simpleSelectedList, options));
						setSelectedAccounts(contacts.filter((contact) => isValidEmail(contact.label ?? '')));
						setSearchText('');
					}}
					requireUniqueChips
					ChipComponent={CustomChip}
					maxChips={null}
				/>
			</div>
			<fieldset
				className={styles.rights}
				aria-label={t('account_details.rights_to_add', 'Rights to add')}
			>
				<div className={styles.rightsColumn}>
					<RadioGroup
						legend={
							<ds-text as="h2" size="small" color="gray0" weight="bold">
								{t('label.read_options', 'Read options')}
							</ds-text>
						}
						value={readRight}
						onChange={setReadRight}
					>
						<Radio value="none" label={t('label.none', 'None')} />
						<Radio value="readWrite" label={t('account_details.read_write', 'Read / Write')} />
						<Radio value="readOnly" label={t('account_details.read_only', 'Read Only')} />
					</RadioGroup>
				</div>
				<div className={styles.rightsColumn}>
					<RadioGroup
						legend={
							<ds-text as="h2" size="small" color="gray0" weight="bold">
								{t('label.sending_options', 'Send options')}
							</ds-text>
						}
						value={sendRight}
						onChange={setSendRight}
					>
						<Radio value="none" label={t('label.none', 'None')} />
						<Radio value="sendAs" label={t('account_details.send_check', 'Send')} />
						<Radio
							value="sendOnBehalf"
							label={t('account_details.send_on_behalf_of_check', 'Send on Behalf of')}
						/>
					</RadioGroup>
				</div>
			</fieldset>
			<div className="w-full pt-lg">
				<Button
					label={t(
						'account_details.add_the_account_group_with_selected_rights',
						'ADD THE ACCOUNT / GROUP WITH SELECTED RIGHTS',
					)}
					onClick={(): void => addAccountGroupRights()}
					width="fill"
					type="outlined"
					disabled={
						(readRight === 'none' && sendRight === 'none') ||
						!selectedAccounts?.length ||
						batchDelegates.isPending
					}
				/>
			</div>
		</>
	);
};
