/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { theme } from '@zextras/ui-components';
import { useLicenseV1Info } from '@zextras/ui-shared';
import { format } from 'date-fns';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { DATE_FORMAT } from '../../constants';
import styles from './card.module.css';

export const SubscriptionStatus = () => {
  const titleId = useId();
  const { t } = useTranslation();

  const { data: licenseData } = useLicenseV1Info();
  const startDate = licenseData?.startDate ? format(licenseData.startDate, DATE_FORMAT) : '';
  const startDateLabel = `${t('label.since', 'Since')} ${startDate}`;

  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <ds-text size="small" as="span" color="gray0" id={titleId}>
        {t('core.subscription.status', 'Subscription status')}
      </ds-text>
      <ds-badge color={theme.color.successBanner}>
        <ds-text weight="bold" color="gray0" style={{ fontSize: '1.5rem' }}>
          {t('label.active', 'Active').toUpperCase()}
        </ds-text>
      </ds-badge>
      <ds-text style={{ paddingTop: '1rem' }}>{startDateLabel}</ds-text>
    </section>
  );
};
