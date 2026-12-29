/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { Container, ListRow, Row, Select, Switch,TextInput } from '@zextras/ui-components';
import { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { DISABLED, ENABLED } from '../../../constants';
import {
  useAccountForm,
  useSetAccountValues,
  useToggleAccountValue,
} from '../account-form-context';
import { isInvalidRecoveryEmail } from './is-invalid-recovery-email';

export const ForgottenPassword = () => {
  const { form } = useAccountForm();
  const values = useSelector(form.store, (s) => s.values as Record<string, any>);
  const setAccountValues = useSetAccountValues();
  const toggleAccountValue = useToggleAccountValue();
  const [t] = useTranslation();
  const hasRecoveryEmailError = isInvalidRecoveryEmail(values?.zimbraPrefPasswordRecoveryAddress);

  const onRecoveryEmailChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setAccountValues((prev: Record<string, any>) => ({
      ...prev,
      zimbraPrefPasswordRecoveryAddress: e.target.value.trim(),
    }));
  };

  const onRecoveryStatusChange = (v: string): void => {
    setAccountValues((prev: Record<string, any>) => ({
      ...prev,
      zimbraPrefPasswordRecoveryAddressStatus: v,
    }));
  };

  const recoveryStatus: Array<{ label: string; value: string }> = [
    {
      label: t('label.pending', 'Pending'),
      value: 'pending',
    },
    {
      label: t('label.verified', 'Verified'),
      value: 'verified',
    },
  ];

  return (
    <Row
      mainAlignment="flex-start"
      crossAlignment="flex-start"
      padding={{ all: 'large' }}
      width="100%"
    >
      <ds-text as="h2" weight="bold">
        {t('label.forgotten_password', 'Forgotten Password')}
      </ds-text>
      <Row mainAlignment="center" width="100%">
        <Container
          height="fit"
          crossAlignment="flex-start"
          background="gray6"
          padding={{ top: 'large' }}
        >
          <ListRow crossAlignment="center">
            <Container crossAlignment="flex-start" mainAlignment="center" width="30%" padding={{ right: 'small' }}>
              <Switch
                value={values?.zimbraFeatureResetPasswordStatus === 'enabled'}
                onClick={(): void =>
                  toggleAccountValue('zimbraFeatureResetPasswordStatus', ENABLED, DISABLED)
                }
                label={t(
                  'label.user_can_ask_for_forgotten_password_token',
                  'User can ask for a forgotten password token',
                )}
              />
            </Container>
            <Container width="40%" padding={{ right: 'small', left: 'small' }}>
              <TextInput
                label={t('label.user_recovery_email', 'User Recovery Email')}
                name="zimbraPrefPasswordRecoveryAddress"
                autoComplete="off"
                value={values?.zimbraPrefPasswordRecoveryAddress ?? ''}
                onChange={onRecoveryEmailChange}
                description={
                  hasRecoveryEmailError
                    ? t('label.enter_valid_email_address', 'Enter valid email Address')
                    : undefined
                }
                hasError={hasRecoveryEmailError}
              />
            </Container>
            <Container width="30%" padding={{ left: 'small' }}>
              {values?.zimbraId ? (
                <Select
                  label={t('label.status', 'Status')}
                  items={recoveryStatus}
                  selection={
                    recoveryStatus.find(
                      (item) => item.value === values?.zimbraPrefPasswordRecoveryAddressStatus,
                    ) ?? recoveryStatus[0]
                  }
                  onChange={onRecoveryStatusChange}
                />
              ) : (
                <></>
              )}
            </Container>
          </ListRow>
        </Container>
      </Row>
    </Row>
  );
};
