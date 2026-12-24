/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { LabeledValue } from '@zextras/ui-components';
import { FC } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { READ_MAILS_ONLY } from '../../../constants';
import { delegateRightsType } from '../../utility/utils';
import { useAccountForm } from '../account-form-context';
import { getFolderPermForRights } from '../delegates-section/utils';
import styles from './add-delegate-section.module.css';
import { sendingOptionLabel } from './sending-option-label';
import { SharedFolders } from './shared-folders';

export const DelegateAddSection: FC = () => {
  const [t] = useTranslation();
  const DELEGETES_RIGHTS_TYPE = delegateRightsType(t);
  const { form, deligateDetail } = useAccountForm();
  const values = useSelector(form.store, (s) => s.values as Record<string, any>);
  const accountDetail = values;
  const sendingOption = sendingOptionLabel(t, deligateDetail?.right?.[0]?._content, {
    granteeEmail: deligateDetail?.grantee?.[0]?.name,
    targetEmail: accountDetail?.zimbraMailDeliveryAddress,
  });

  return (
    <div className={styles.section}>
      <div className={`${styles.row} pt-lg`}>
        <ds-text size="small" color="gray0" weight="bold" as="h3">
          {t('account_details.abstract', `Abstract`)}
        </ds-text>
      </div>
      <div className={`${styles.row} pt-lg`}>
        <ds-text size="small" color="gray0" weight="bold" as="h3">
          <Trans
            i18nKey="account_details.deligate_abstract_text"
            defaults="The user {{granteeEmail}} will be able to send mails {{right}} {{targetEmail}}"
            values={{
              granteeEmail: deligateDetail?.grantee[0]?.name,
              targetEmail: accountDetail?.zimbraMailDeliveryAddress,
              right:
                deligateDetail?.right?.[0]?._content === 'sendAs'
                  ? t('account_details.as', 'as')
                  : t('account_details.on_behalf_of', 'on behalf of'),
            }}
          />
        </ds-text>
      </div>
      <div className={`${styles.row} pt-md`}>
        <ds-divider></ds-divider>
      </div>
      <div className={`${styles.row} pt-lg`}>
        <LabeledValue
          label={t('account_details.delegate_rights', 'Delegate`s rights')}
          value={
            DELEGETES_RIGHTS_TYPE.find(
              (item: any) => item.value === deligateDetail?.delegeteRights,
            )?.label
          }
        />
      </div>
      {getFolderPermForRights(deligateDetail?.delegeteRights) && (
        <div className="w-full pt-lg">
          <SharedFolders />
        </div>
      )}
      {deligateDetail?.delegeteRights !== READ_MAILS_ONLY && (
        <div className={`${styles.row} pt-lg`}>
          <LabeledValue
            label={t('account_details.sendin_options', 'Sending Options')}
            defaultValue={sendingOption}
            value={sendingOption}
          />
        </div>
      )}
    </div>
  );
};
