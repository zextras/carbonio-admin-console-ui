/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useSelector } from '@tanstack/react-store';
import { Radio, RadioGroup, Select } from '@zextras/ui-components';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { SEND_MAILS_ONLY, SEND_READ_MAILS, SEND_READ_MANAGE_MAILS } from '../../../constants';
import { delegateRightsType } from '../../utility/utils';
import { useAccountForm } from '../account-form-context';
import { getFolderPermForRights } from '../delegates-section/utils';
import styles from './add-delegate-section.module.css';
import { sendingOptionLabel } from './sending-option-label';
import { SharedFolders } from './shared-folders';

export const DelegateSetRightsSection: FC = () => {
  const [t] = useTranslation();
  const sendingOption = '';
  const DELEGETES_RIGHTS_TYPE = delegateRightsType(t);
  const { form, deligateDetail, setDeligateDetail } = useAccountForm();
  const values = useSelector(form.store, (s) => s.values as Record<string, any>);
  const accountDetail = values;
  const addresses = {
    granteeEmail: deligateDetail?.grantee?.[0]?.name,
    targetEmail: accountDetail?.zimbraMailDeliveryAddress,
  };

  const onWhoDelegateChange = (v: any): any => {
    setDeligateDetail((prev: any) => ({ ...prev, delegeteRights: v }));
  };
  return (
    <div className={styles.section}>
      <div className={`${styles.row} pt-lg`}>
        <ds-text size="small" color="gray0" weight="bold" as="h3">
          {t('account_details.delegate_rights', 'Delegate`s rights')}
        </ds-text>
      </div>
      <div className={`${styles.row} pt-lg pl-lg`}>
        <Select
          label={t(
            'account_details.what_rights_will_the_delegate_have',
            'What rights will the delegate have?',
          )}
          items={DELEGETES_RIGHTS_TYPE}
          selection={
            DELEGETES_RIGHTS_TYPE.find(
              (item: { value: string; label: string }) =>
                item.value === deligateDetail?.delegeteRights,
            ) ?? { label: '', value: '' }
          }
          onChange={onWhoDelegateChange}
        />
      </div>
      <div className={`${styles.row} pt-md`}>
        <ds-divider></ds-divider>
      </div>
      {(deligateDetail?.delegeteRights === SEND_MAILS_ONLY ||
        deligateDetail?.delegeteRights === SEND_READ_MAILS ||
        deligateDetail?.delegeteRights === SEND_READ_MANAGE_MAILS) && (
        <>
          <div className={`${styles.row} pt-lg`}>
            <ds-text size="small" color="gray0" weight="bold" as="h3">
              {t('account_details.sending_options', `Sending Options`)}
            </ds-text>
          </div>
          <div className={`${styles.row} pt-lg pl-lg`}>
            <RadioGroup value={sendingOption || deligateDetail?.right?.[0]?._content}>
                <Radio
                  label={sendingOptionLabel(t, 'sendAs', addresses)}
                  value="sendAs"
                  onClick={(): void => {
                    setDeligateDetail((prev: any) => ({
                      ...prev,
                      right: [{ _content: 'sendAs' }],
                    }));
                  }}
                  iconColor="primary"
                />
                <Radio
                  label={sendingOptionLabel(t, 'sendOnBehalfOf', addresses)}
                  value="sendOnBehalfOf"
                  onClick={(): void => {
                    setDeligateDetail((prev: any) => ({
                      ...prev,
                      right: [{ _content: 'sendOnBehalfOf' }],
                    }));
                  }}
                  iconColor="primary"
                />
            </RadioGroup>
          </div>
        </>
      )}
      {getFolderPermForRights(deligateDetail?.delegeteRights) && (
        <div className="box-border w-full pt-lg pl-lg">
          <SharedFolders />
        </div>
      )}
    </div>
  );
};
