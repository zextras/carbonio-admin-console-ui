/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { Container, Row,TextInput } from '@zextras/ui-components';
import React, { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useAccountForm, useSetAccountValues } from './account-form-context';
import { useAccountFieldError } from './use-account-field-error';

type PhoneFieldProps = {
  name: 'telephoneNumber' | 'homePhone' | 'mobile' | 'pager' | 'facsimileTelephoneNumber';
  label: string;
};

const PhoneField = ({ name, label }: PhoneFieldProps) => {
  const { form } = useAccountForm();
  const value = useSelector(form.store, (s) => s.values[name] as string | undefined);
  const error = useAccountFieldError(name);
  return (
    <TextInput
      label={label}
      autoComplete="off"
      name={name}
      value={value ?? ''}
      onChange={(e): void => form.setFieldValue(name, e.target.value)}
      {...error}
    />
  );
};

export const EditAccountContactsSection: React.FC = () => {
  const { form } = useAccountForm();
  const setAccountValues = useSetAccountValues();
  const values = useSelector(form.store, (s) => s.values as Record<string, any>);
  const [t] = useTranslation();

  const changeAccDetail = (e: ChangeEvent<HTMLInputElement>): void => {
    setAccountValues((prev: Record<string, any>) => ({
      ...prev,
      [e?.target.name]: e.target.value,
    }));
  };

  return (
    <Container
      mainAlignment="flex-start"
      padding={{ left: 'large', right: 'extralarge', bottom: 'large' }}
      style={{ overflow: 'auto' }}
    >
      <Row mainAlignment="flex-start" padding={{ left: 'small' }} width="100%">
        <Row padding={{ top: 'large' }} width="100%" mainAlignment="space-between">
          <ds-text size="small" color="gray0" weight="bold" as="h2">
            {t('label.phone', 'Phone')}
          </ds-text>
        </Row>
        <Row padding={{ top: 'large', left: 'large' }} width="100%" mainAlignment="space-between">
          <Row width="48%" mainAlignment="space-between">
            <PhoneField name="telephoneNumber" label={t('label.phone', 'Phone')} />
          </Row>
          <Row width="48%" mainAlignment="space-between">
            <PhoneField name="homePhone" label={t('label.home', 'Home')} />
          </Row>
        </Row>
        <Row width="100%" padding={{ top: 'large', left: 'large' }} mainAlignment="space-between">
          <Row width="48%" mainAlignment="flex-start">
            <PhoneField name="mobile" label={t('label.mobile', 'Mobile')} />
          </Row>
          <Row width="48%" mainAlignment="flex-start">
            <PhoneField name="pager" label={t('label.pager', 'Pager')} />
          </Row>
        </Row>
        <Row width="100%" padding={{ top: 'large', left: 'large' }} mainAlignment="space-between">
          <Row width="48%" mainAlignment="flex-start">
            <PhoneField name="facsimileTelephoneNumber" label={t('label.fax_number', 'Fax Number')} />
          </Row>
        </Row>
      </Row>
      <Row mainAlignment="flex-start" padding={{ top: 'large', left: 'small' }} width="100%">
        <Row padding={{ top: 'large' }}>
          <ds-text size="small" color="gray0" weight="bold" as="h2">
            {t('label.company', 'Company')}
          </ds-text>
        </Row>
        <Row padding={{ top: 'large', left: 'large' }} width="100%" mainAlignment="space-between">
          <Row width="48%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.company', 'Company')}
              onChange={changeAccDetail}
              name="company"
              value={values?.company ?? ''}
            />
          </Row>
          <Row width="48%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.job_title', 'Job Title')}
              onChange={changeAccDetail}
              name="title"
              value={values?.title ?? ''}
            />
          </Row>
        </Row>
      </Row>
      <Row mainAlignment="flex-start" padding={{ top: 'large', left: 'small' }} width="100%">
        <Row padding={{ top: 'large' }}>
          <ds-text size="small" color="gray0" weight="bold" as="h2">
            {t('label.address', 'Address')}
          </ds-text>
        </Row>
        <Row padding={{ top: 'large', left: 'large' }} width="100%" mainAlignment="space-between">
          <Row width="48%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.country', 'Country')}
              onChange={changeAccDetail}
              name="co"
              value={values?.co ?? ''}
            />
          </Row>
          <Row width="48%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.state', 'State')}
              onChange={changeAccDetail}
              name="st"
              value={values?.st ?? ''}
            />
          </Row>
        </Row>
        <Row padding={{ top: 'large', left: 'large' }} width="100%" mainAlignment="space-between">
          <Row width="48%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.city', 'City')}
              onChange={changeAccDetail}
              name="l"
              value={values?.l ?? ''}
            />
          </Row>
          <Row width="48%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.postal_code', 'Postal Code')}
              onChange={changeAccDetail}
              name="postalCode"
              value={values?.postalCode ?? ''}
            />
          </Row>
        </Row>
        <Row padding={{ top: 'large', left: 'large' }} width="100%" mainAlignment="space-between">
          <Row width="100%" mainAlignment="flex-start">
            <TextInput
              autoComplete="off"
              label={t('label.address', 'Address')}
              onChange={changeAccDetail}
              name="street"
              value={values?.street ?? ''}
            />
          </Row>
        </Row>
      </Row>
    </Container>
  );
};
