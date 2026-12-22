/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSelector } from '@tanstack/react-store';
import { Container, Row, Switch, useSnackbar } from '@zextras/ui-components';
import { useIsAdvanced, useUserSettings } from '@zextras/ui-shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { TRUE } from '../../constants';
import {
  getGlobalLoginAsEnabled,
  globalLoginAsEnabledQueryKey,
} from '../../services/get-global-login-as-enabled';
import { useAccountMembership } from '../../services/use-account-membership';
import { useAccountForm, useSetAccountValues, useToggleAccountValue } from './account-form-context';
import {
  AdminRightsSection,
  filterAdminGroups,
} from './administration-section/admin-rights-section';

export const EditAccountAdministrationSection = () => {
  const { form, account, savedValues, isSaving } = useAccountForm();
  const setAccountValues = useSetAccountValues();
  const toggleAccountValue = useToggleAccountValue();
  const values = useSelector(form.store, (s) => s.values as Record<string, any>);
  const accountDetail = values;
  const initAccountDetail = savedValues as Record<string, any>;

  const { data: membershipDl = [] } = useAccountMembership(account.id);
  const adminGroups = filterAdminGroups(membershipDl);

  const isAdvanced = useIsAdvanced();
  const userSetting = useUserSettings();
  const [t] = useTranslation();

  const isGlobalAdmin = userSetting?.attrs?.zimbraIsAdminAccount === TRUE;
  const { data: isGlobalLoginAsEnabled } = useQuery({
    queryKey: globalLoginAsEnabledQueryKey,
    queryFn: getGlobalLoginAsEnabled,
    enabled: isAdvanced && isGlobalAdmin,
    refetchOnMount: 'always',
  });
  const queryClient = useQueryClient();
  const createSnackbar = useSnackbar();
  const [isCheckingLoginAs, setIsCheckingLoginAs] = useState(false);

  function handleLoginAsCheck(isEnabled: boolean): void {
    if (isEnabled) {
      toggleAccountValue('loginAs', true, false);
      return;
    }
    createSnackbar({
      severity: 'warning',
      label: t(
        'account_details.login_as_user_disabled_globally',
        '"Login as user" has been disabled globally',
      ),
    });
  }

  function handleLoginAsCheckError(error: unknown): void {
    createSnackbar({
      severity: 'error',
      label:
        error instanceof Error && error.message
          ? error.message
          : t('label.something_wrong_error_msg', 'Something went wrong. Please try again.'),
    });
  }

  function onLoginAsToggle(): void {
    setIsCheckingLoginAs(true);
    queryClient
      .query({
        queryKey: globalLoginAsEnabledQueryKey,
        queryFn: getGlobalLoginAsEnabled,
        staleTime: 0,
      })
      .then(handleLoginAsCheck)
      .catch(handleLoginAsCheckError)
      .finally(() => setIsCheckingLoginAs(false));
  }

  const showDelegatedRights =
    isAdvanced &&
    accountDetail?.zimbraIsAdminAccount !== 'TRUE' &&
    accountDetail?.zimbraIsDelegatedAdminAccount === 'TRUE';
  const showLoginAs =
    isAdvanced &&
    isGlobalAdmin &&
    isGlobalLoginAsEnabled === true &&
    (accountDetail?.zimbraIsAdminAccount === 'TRUE' ||
      accountDetail?.zimbraIsDelegatedAdminAccount === 'TRUE');

  return (
    <Container
      mainAlignment="flex-start"
      padding={{ left: 'large', right: 'extralarge', bottom: 'large' }}
      style={{ overflow: 'auto' }}
    >
      <Row mainAlignment="flex-start" padding={{ left: 'small' }} width="100%">
        <Row padding={{ top: 'large' }} width="100%" mainAlignment="space-between">
          <ds-text size="small" color="gray0" weight="bold" as="h2">
            {t('label.roles', 'Roles')}
          </ds-text>
        </Row>
        {isGlobalAdmin && (
          <Row width="100%" padding={{ top: 'large', left: 'large' }} mainAlignment="flex-start">
            <Row width="40%" padding={{ top: 'large' }} mainAlignment="flex-start">
              <Switch
                value={accountDetail?.zimbraIsAdminAccount === 'TRUE'}
                onClick={(): void => {
                  if (accountDetail?.zimbraIsAdminAccount === 'FALSE') {
                    form.setFieldValue('deleteAdministrationRights', adminGroups);
                  } else {
                    form.setFieldValue('deleteAdministrationRights', []);
                  }
                  toggleAccountValue('zimbraIsAdminAccount');
                  setAccountValues((prev: Record<string, any>) => ({
                    ...prev,
                    zimbraIsDelegatedAdminAccount: initAccountDetail?.zimbraIsDelegatedAdminAccount,
                  }));
                  if (
                    accountDetail?.zimbraIsAdminAccount === 'TRUE' &&
                    initAccountDetail?.zimbraIsDelegatedAdminAccount !== 'TRUE'
                  ) {
                    form.setFieldValue('loginAs', false);
                  }
                }}
                label={t('account_details.global_administration', 'Global administration')}
              />
            </Row>
          </Row>
        )}

        {isAdvanced && (
          <Row width="100%" padding={{ top: 'large', left: 'large' }} mainAlignment="flex-start">
            <Row width="40%" mainAlignment="flex-start">
              {accountDetail?.zimbraIsAdminAccount !== 'TRUE' && (
                <Switch
                  value={accountDetail?.zimbraIsDelegatedAdminAccount === 'TRUE'}
                  onClick={(): void => {
                    if (accountDetail?.zimbraIsDelegatedAdminAccount === 'TRUE') {
                      form.setFieldValue('loginAs', false);
                    }
                    toggleAccountValue('zimbraIsDelegatedAdminAccount');
                  }}
                  label={t('account_details.delegated_administration', 'Delegated administration')}
                />
              )}
            </Row>
          </Row>
        )}
        {showLoginAs && (
          <Row width="100%" padding={{ top: 'large', left: 'large' }} mainAlignment="flex-start">
            <Row width="40%" mainAlignment="flex-start">
              <Switch
                disabled={isSaving || isCheckingLoginAs || accountDetail.loginAs === undefined}
                value={accountDetail.loginAs === true}
                onClick={onLoginAsToggle}
                label={t('account_details.show_login_as_user', 'Show "Login as user"')}
              />
            </Row>
          </Row>
        )}
        {showDelegatedRights && (
          <AdminRightsSection
            accountId={account.id}
            accountName={accountDetail?.name}
            adminGroups={adminGroups}
          />
        )}
      </Row>
    </Container>
  );
};
