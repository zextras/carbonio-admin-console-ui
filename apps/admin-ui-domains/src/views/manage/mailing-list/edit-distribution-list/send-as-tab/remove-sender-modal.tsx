/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { Button, Container, Modal, Row } from '@zextras/ui-components';
import { type FC } from 'react';
import { Trans } from 'react-i18next';

import { getItalianSendTabText, useSendTabTranslation } from '../send-tab-texts';

type RemoveSenderModalProps = {
	open: boolean;
	sender: { name?: string; sendAcl?: string } | null;
	isRequestInProgress: boolean;
	onCancel: () => void;
	onConfirm: () => void;
};

export const RemoveSenderModal: FC<RemoveSenderModalProps> = ({
	open,
	sender,
	isRequestInProgress,
	onCancel,
	onConfirm
}) => {
	const { t, language } = useSendTabTranslation();
	const removeMessageKey = 'domain.distributionList.sendAs.removeAuthorizedSenderMsg';
	const italianRemoveMessage = getItalianSendTabText(language, removeMessageKey);

	return (
		<Modal
			size="small"
			title={t(
				'domain.distributionList.sendAs.removeAuthorizedSender',
				'Remove authorized sender'
			)}
			open={open}
			customFooter={
				<Container orientation="horizontal" mainAlignment="flex-end">
					<Row style={{ gap: '1rem' }}>
						<Button
							label={t('domain.distributionList.NoCancel', 'NO, CANCEL')}
							color="gray0"
							type="outlined"
							onClick={onCancel}
							disabled={isRequestInProgress}
						/>
						<Button
							label={t('domain.distributionList.yesRemoveIt', 'YES, REMOVE IT')}
							color="error"
							onClick={onConfirm}
							disabled={isRequestInProgress}
						/>
					</Row>
				</Container>
			}
			showCloseIcon
			onClose={onCancel}
		>
			<Container padding={{ top: 'extralarge', bottom: 'extralarge' }} mainAlignment="flex-start">
				<ds-text as="p" size={'large'} overflow="break-word">
					<Trans
						i18nKey={italianRemoveMessage ? undefined : removeMessageKey}
						defaults={
							italianRemoveMessage ??
							'Are you sure you want to remove <bold>{{name}}</bold> with permission level <bold>{{permission}}</bold> from the list?'
						}
						components={{ bold: <strong /> }}
						values={{
							name: sender?.name,
							permission:
								sender?.sendAcl === 'sendAsDistList'
									? t('domain.distributionList.sendAs.sendAs', 'Send As')
									: t('account_details.send_on_behalf_of_check', 'Send on behalf of')
						}}
					/>
				</ds-text>
			</Container>
		</Modal>
	);
};
