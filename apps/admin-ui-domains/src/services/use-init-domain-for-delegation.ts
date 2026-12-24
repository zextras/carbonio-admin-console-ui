/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from '@zextras/ui-components';
import { useTranslation } from 'react-i18next';

import { ZIMBRA_ADMIN_URN } from '../constants';
import { domainQueryKeys } from './domain-query-keys';
import { InitDomainForDelegation } from './init-domain-for-delegation';

export type InitDomainForDelegationVariables = {
	domain: string;
};

export function useInitDomainForDelegation() {
	const [t] = useTranslation();
	const createSnackbar = useSnackbar();
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ domain }: InitDomainForDelegationVariables) =>
			InitDomainForDelegation('/admin/initDomainForDelegation', {
				_jsns: ZIMBRA_ADMIN_URN,
				domain
			}),
		onSuccess: (res) => {
			void queryClient.invalidateQueries({ queryKey: domainQueryKeys.initializedDomainsBase() });
			createSnackbar({
				severity: 'success',
				label:
					res?.message ||
					t('label.the_last_changes_has_been_saved_successfully', 'Changes have been saved successfully'),
			});
		},
		onError: (error: Error) => {
			createSnackbar({
				severity: 'error',
				label:
					error?.message ||
					t('label.something_wrong_error_msg', 'Something went wrong. Please try again.'),
			});
		}
	});
}
