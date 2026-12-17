/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { HorizontalWizard, WizardInSection } from '@zextras/ui-components';
import { useTranslation } from 'react-i18next';

import { useAccountForm } from '../account-form-context';
import { DelegateAddSection } from '../add-delegate-section/delegate-add-section';
import { DelegateSelectModeSection } from '../add-delegate-section/delegate-selectmode-section';
import { DelegateSetRightsSection } from '../add-delegate-section/delegate-setright-section';
import { isDelegateChosen, isDelegateRightsComplete } from './utils';
import { createWizardStepButtons } from './wizard-step-buttons';

type AddDelegateWizardProps = {
	onCancel: () => void;
	onAdd: () => void;
	/** While the delegate is being saved, ADD is disabled. */
	isSaving: boolean;
};

/** The three-step add-delegate wizard (mode, rights, confirm). */
export const AddDelegateWizard = ({ onCancel, onAdd, isSaving }: AddDelegateWizardProps) => {
	const [t] = useTranslation();
	const { deligateDetail, folderList } = useAccountForm();

	const { CancelButton, EmptyPrevButton, NextButton, PrevButton, AddButton } =
		createWizardStepButtons(t, onCancel, onAdd, isSaving);

	const delegateChosen = isDelegateChosen(deligateDetail);
	const rightsComplete = isDelegateRightsComplete(deligateDetail, folderList);

	const wizardSteps = [
		{
			name: 'select-mode',
			label: t('account_details.select_mode', 'SELECT MODE'),
			icon: 'PlusOutline',
			view: DelegateSelectModeSection,
			clickDisabled: true,
			canGoNext: (): boolean => delegateChosen,
			CancelButton,
			PrevButton: EmptyPrevButton,
			NextButton,
		},
		{
			name: 'set-rights',
			label: t('account_details.set_rights', 'SET RIGHTS'),
			icon: 'OptionsOutline',
			view: DelegateSetRightsSection,
			clickDisabled: true,
			canGoNext: (): boolean => rightsComplete,
			CancelButton,
			PrevButton,
			NextButton,
		},
		{
			name: 'add-delegate',
			label: t('account_details.ADD', 'ADD'),
			icon: 'KeyOutline',
			view: DelegateAddSection,
			clickDisabled: true,
			canGoNext: (): boolean => delegateChosen && rightsComplete,
			CancelButton,
			PrevButton,
			NextButton: AddButton,
		},
	];

	return (
		<HorizontalWizard
			steps={wizardSteps}
			title={t('account_details.add_user_on_delegates_list', 'Add user on Delegates List')}
			Wrapper={WizardInSection}
			setToggleWizardSection={onCancel}
		/>
	);
};
