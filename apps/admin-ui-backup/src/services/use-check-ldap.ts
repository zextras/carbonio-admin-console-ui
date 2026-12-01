/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useMutation } from '@tanstack/react-query';
import { useSnackbar } from '@zextras/ui-components';
import { useTranslation } from 'react-i18next';

import type { CheckLdapResponse } from '../../types';
import { checkLdap } from './check-ldap';

export function useCheckLdap() {
  const [t] = useTranslation();
  const createSnackbar = useSnackbar();

  return useMutation<CheckLdapResponse, Error, void>({
    mutationFn: () => checkLdap(),
    onSuccess: (data) => {
      if (data?.ok) {
        createSnackbar({
          severity: 'success',
          label: t('backup.ldap_working_properly', 'Ldap working properly'),
        });
      } else {
        createSnackbar({
          severity: 'error',
          label: t('label.something_wrong_error_msg', 'Something went wrong. Please try again.'),
        });
      }
    },
    onError: (error) => {
      createSnackbar({
        severity: 'error',
        label:
          error?.message ??
          t('label.something_wrong_error_msg', 'Something went wrong. Please try again.'),
      });
    },
  });
}
