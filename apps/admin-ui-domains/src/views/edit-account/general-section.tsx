/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { ChipInput, CustomChip, PlainTextarea, TextInput } from '@zextras/ui-components';
import { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

import { useSelectedDomain } from '../../hooks/use-selected-domain';
import { useAccountForm, useSetAccountValues } from './account-form-context';
import styles from './general-section.module.css';
import { AccountInfoFields } from './general-section/account-info-fields';
import { AccountStatusFlags } from './general-section/account-status-flags';
import { PasswordFields } from './general-section/password-fields';
import { QuotaDisplay } from './general-section/quota-display';
import { ResourceFields } from './general-section/resource-fields';
import { SessionsTable } from './general-section/sessions-table';
import { SettingsFields } from './general-section/settings-fields';
import { hasExternalLdapUrl, isLdapAuthWithoutFallback } from './general-section/utils';

type EditAccountGeneralSectionProps = {
  onNavigateToAdministration: () => void;
};

export const EditAccountGeneralSection = ({
  onNavigateToAdministration,
}: EditAccountGeneralSectionProps) => {
  const { form, kind, directMemberList, inDirectMemberList, allowedDeletePassword } =
    useAccountForm();
  const isResource = kind === 'resource';
  const values = useSelector(form.store, (s) => s.values as Record<string, any>);
  const setAccountValues = useSetAccountValues();
  const { data: domain } = useSelectedDomain();
  const domainInformation = domain?.a;
  const [t] = useTranslation();

  const isHidePassword = isLdapAuthWithoutFallback(domainInformation);
  const extLdapAuth = hasExternalLdapUrl(domainInformation);

  const changeAccDetail = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setAccountValues((prev: Record<string, any>) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className={styles.section}>
      {isResource && <ResourceFields />}
      <AccountInfoFields onNavigateToAdministration={onNavigateToAdministration} />
      {!isResource && <QuotaDisplay />}
      <AccountStatusFlags />
      <PasswordFields
        isHidePassword={isHidePassword}
        allowedDeletePassword={allowedDeletePassword}
      />

      {extLdapAuth && (
        <>
          <div className={styles.row}>
            <ds-divider></ds-divider>
          </div>
          <div className={styles.group}>
            <div className={styles.heading}>
              <ds-text as="h2" size="small" color="gray0" weight="bold">
                {t('domain.accounts.editAccount.externalldap', 'External LDAP')}
              </ds-text>
            </div>
            <div className={styles.field}>
              <div className={styles.fieldControl}>
                <TextInput
                  label={t(
                    'domain.accounts.editAccount.externalldapReferenceForAuthentication',
                    'External LDAP Reference for Authentication',
                  )}
                  autoComplete="off"
                  onChange={changeAccDetail}
                  name="zimbraAuthLdapExternalDn"
                  value={values?.zimbraAuthLdapExternalDn ?? ''}
                />
              </div>
            </div>
          </div>
        </>
      )}
      <div className={styles.dividerMedium}>
        <ds-divider></ds-divider>
      </div>
      <SettingsFields />
      <div className={styles.dividerLarge}>
        <ds-divider></ds-divider>
      </div>
      <div className={styles.heading}>
        <ds-text as="h2" size="small" color="gray0" weight="bold">
          {t('label.distribution_list', 'Distribution List')}
        </ds-text>
      </div>
      <div className={styles.field}>
        <div className={styles.fieldControl}>
          <ChipInput
            placeholder={t(
              'account_details.this_account_is_a_direct_member_of',
              'This account is a direct member of',
            )}
            background="gray4"
            disabled
            value={directMemberList}
            ChipComponent={CustomChip}
            maxChips={null}
          />
        </div>
      </div>
      <div className={styles.field}>
        <div className={styles.fieldControl}>
          <ChipInput
            placeholder={t(
              'account_details.this_account_is_a_in_direct_member_of',
              'This account is an indirect member of',
            )}
            background="gray4"
            disabled
            value={inDirectMemberList}
            ChipComponent={CustomChip}
            maxChips={null}
          />
        </div>
      </div>
      <div className={styles.dividerMedium}>
        <ds-divider></ds-divider>
      </div>
      <div className={styles.group}>
        <div className={styles.indented}>
          <TextInput
            label={t('label.description', 'Description')}
            autoComplete="off"
            value={values?.description ?? ''}
            onChange={changeAccDetail}
            name="description"
          />
        </div>
        <div className={styles.indented}>
          <PlainTextarea
            label={t('label.notes', 'Notes')}
            value={values?.zimbraNotes ?? ''}
            name="zimbraNotes"
            onChange={changeAccDetail}
          />
        </div>
      </div>
      <div className={styles.dividerMedium}>
        <ds-divider></ds-divider>
      </div>
      {!isResource && <SessionsTable />}
    </div>
  );
};
