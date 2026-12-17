/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import {
	Button,
	Container,
	CustomHeaderFactory,
	HoverableRowFactory,
	Padding,
	Row,
	Table,
	useSnackbar,
} from '@zextras/ui-components';
import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import logo from '../../../assets/gardian.svg';
import { useBatchDelegates } from '../../../services/use-batch-delegates';
import { useAccountForm } from '../account-form-context';
import { AddDelegateWizard } from './add-delegate-wizard';
import {
	buildDelegateSaveBatch,
	delegateErrorSnackbar,
	type DelegateIdentity,
	type DelegateRow,
	getRightsFromGrant,
	isEmptyBatch,
} from './utils';

/** The table selects one delegate at a time. */
type SingleSelection = [string] | [];

type AdvancedDelegatesTableProps = {
	identitiesList: Array<any>;
	identityRows: Array<DelegateRow>;
	refetchGrants: () => void;
};

/**
 * Advanced delegates view: toolbar (add/edit/remove), the delegates table
 * with its empty state, and the add-delegate wizard.
 */
export const AdvancedDelegatesTable = ({
	identitiesList,
	identityRows,
	refetchGrants,
}: AdvancedDelegatesTableProps) => {
	const [t] = useTranslation();
	const createSnackbar = useSnackbar();
	const { form, folderList, deligateDetail, setDeligateDetail } = useAccountForm();
	const accountDetail = useSelector(form.store, (s) => s.values as Record<string, any>);
	const batchDelegates = useBatchDelegates(accountDetail?.zimbraId);

	const [showCreateIdentity, setShowCreateIdentity] = useState<boolean>(false);
	// The delegate opened with EDIT, as loaded; undefined while adding a new one.
	const [editedDelegate, setEditedDelegate] = useState<DelegateIdentity | undefined>(undefined);
	const [selectedRows, setSelectedRows] = useState<SingleSelection>([]);

	const headers = [
		{ id: 'accounts', label: t('label.Accounts', 'Accounts'), width: '30%', bold: true },
		{ id: 'type', label: t('label.Type', 'Type'), width: '20%', bold: true },
		{ id: 'rights', label: t('label.Rights', 'Rights'), width: '25%', bold: true },
		{ id: 'sharing-options', label: t('label.sharing_options', 'Sharing Options'), width: '25%', bold: true },
	];

	const handleCreateDelegate = (): void => {
		setEditedDelegate(undefined);
		// "Who will be the delegates?" starts on A User.
		setDeligateDetail({ grantee: [{ name: '', type: 'usr' }] });
		setShowCreateIdentity(true);
	};

	const handleEditDelegate = (): void => {
		const selectedDelegate: DelegateIdentity | undefined = identitiesList.find(
			(o) => o?.grantee?.[0].id === selectedRows[0],
		);
		if (!selectedDelegate) {
			return;
		}
		setEditedDelegate(selectedDelegate);
		// A copy: the loaded delegates belong to the grants query and stay as loaded.
		setDeligateDetail({
			...selectedDelegate,
			// No folder choice yet for a delegate without folders: a read option defaults it.
			folderSelection: selectedDelegate.folder?.length ? 'all_folders' : undefined,
			delegeteRights: getRightsFromGrant(
				selectedDelegate.folder?.[0]?.perm,
				!!selectedDelegate.right?.length,
			),
		});
		setShowCreateIdentity(true);
	};

	const handleRemoveDelegate = (): void => {
		const selectedDelegate: DelegateIdentity | undefined = identitiesList.find(
			(o) => o?.grantee?.[0].id === selectedRows[0],
		);
		if (!selectedDelegate) {
			return;
		}
		// Removing a delegate is saving it with no rights.
		const batch = buildDelegateSaveBatch({
			original: selectedDelegate,
			draft: { grantee: selectedDelegate.grantee },
			selectedFolderIds: [],
			targetName: accountDetail?.zimbraMailDeliveryAddress,
		});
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
					setSelectedRows([]);
					refetchGrants();
					createSnackbar({
						severity: 'success',
						label: t(
							'account_details.delegate_deleted_successfully',
							'Delegate`s rights deleted successfully',
						),
					});
				},
				onError: (error): void => {
					createSnackbar(delegateErrorSnackbar(t, error));
				},
			},
		);
	};

	const handleSaveDelegate = (): void => {
		const batch = buildDelegateSaveBatch({
			original: editedDelegate,
			draft: deligateDetail,
			selectedFolderIds: folderList.filter((entry: any) => entry.selected).map((entry: any) => entry.id),
			targetName: accountDetail?.zimbraMailDeliveryAddress,
		});
		const onSaved = (): void => {
			refetchGrants();
			setShowCreateIdentity(false);
			createSnackbar({
				severity: 'success',
				label: editedDelegate
					? t('account_details.delegate_updated_successfully', 'Delegate`s rights updated successfully')
					: t('account_details.delegate_created_successfully', 'Delegate`s rights created successfully'),
			});
		};

		if (isEmptyBatch(batch)) {
			onSaved();
			return;
		}
		batchDelegates.mutate(
			{
				reqObject: { ...batch, _jsns: 'urn:zimbra' },
				otherAccount: accountDetail?.zimbraMailDeliveryAddress,
			},
			{
				onSuccess: onSaved,
				onError: (error): void => {
					createSnackbar(delegateErrorSnackbar(t, error));
				},
			},
		);
	};


	return (
		<Container mainAlignment="flex-start" padding={{ left: 'large', right: 'extralarge', bottom: 'large' }}>
			{!showCreateIdentity && (
				<Row mainAlignment="flex-start" padding={{ left: 'small', bottom: 'extralarge' }} width="100%">
					<Row padding={{ top: 'large' }} width="100%" mainAlignment="space-between">
						<ds-text as="h2" size="small" color="gray0" weight="bold">
							{t('label.delegates', 'DELEGATES')}
						</ds-text>
					</Row>
					<Row width="100%" mainAlignment="flex-end" crossAlignment="flex-end">
						<Padding right="large">
							<Button
								type="outlined"
								label={t('label.ADD_NEW', 'ADD NEW')}
								icon="PlusOutline"
								iconPlacement="right"
								color="primary"
								onClick={(): void => handleCreateDelegate()}
							/>
						</Padding>
						<Padding right="large">
							<Button
								type="outlined"
								label={t('label.EDIT', 'EDIT')}
								icon="Edit2Outline"
								iconPlacement="right"
								color="secondary"
								disabled={!selectedRows.length}
								onClick={(): void => handleEditDelegate()}
							/>
						</Padding>
						<Button
							type="outlined"
							label={t('label.REMOVE', 'REMOVE')}
							icon="CloseOutline"
							iconPlacement="right"
							color="error"
							disabled={!selectedRows.length}
							onClick={(): void => handleRemoveDelegate()}
						/>
					</Row>
					<Row
						padding={{ top: 'large', left: 'large', bottom: 'extralarge' }}
						width="100%"
						mainAlignment="space-between"
					>
						{identityRows.length !== 0 && (
							<Table
								label={t('label.delegates', 'DELEGATES')}
								rows={identityRows}
								headers={headers}
								multiSelect={false}
								selectedRows={selectedRows}
								onSelectionChange={(ids): void => setSelectedRows(ids[0] ? [ids[0]] : [])}
								style={{ overflow: 'auto', height: '100%' }}
								RowFactory={HoverableRowFactory}
								HeaderFactory={CustomHeaderFactory}
							/>
						)}
						{identityRows.length === 0 && (
							<Container orientation="column" crossAlignment="center" mainAlignment="center">
								<Row>
									<img src={logo} alt="logo" />
								</Row>
								<Row
									padding={{ top: 'extralarge' }}
									orientation="vertical"
									crossAlignment="center"
									style={{ textAlign: 'center' }}
								>
									<ds-text as="p" weight="light" color="#828282" size="large" overflow="break-word">
										{t('label.this_list_is_empty', 'This list is empty.')}
									</ds-text>
								</Row>
								<Row
									orientation="vertical"
									crossAlignment="center"
									style={{ textAlign: 'center' }}
									padding={{ top: 'small' }}
									width="53%"
								>
									<ds-text as="p" weight="light" color="#828282" size="large" overflow="break-word">
										<Trans
											i18nKey="label.create_otp_list_msg"
											defaults="You can create a new OTP by clicking on <bold>NEW OTP</bold> button up here"
											components={{ bold: <strong /> }}
										/>
									</ds-text>
								</Row>
							</Container>
						)}
					</Row>
				</Row>
			)}
			{showCreateIdentity && (
				<Row mainAlignment="flex-start" padding={{ left: 'small' }} width="100%">
					<AddDelegateWizard
						onCancel={(): void => setShowCreateIdentity(false)}
						onAdd={(): void => handleSaveDelegate()}
						isSaving={batchDelegates.isPending}
					/>
				</Row>
			)}
		</Container>
	);
};
