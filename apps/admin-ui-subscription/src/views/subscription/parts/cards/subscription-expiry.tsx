/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useLicenseV1Info } from '@zextras/ui-shared';
import { differenceInCalendarDays, format } from 'date-fns';
import { TFunction } from 'i18next';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { DATE_FORMAT } from '../../constants';
import styles from './card.module.css';

function getDaysLeftLabel(t: TFunction, daysLeft: number): string {
  if (daysLeft > 365) {
    const years = Math.floor(daysLeft / 365);
    return `${t('core.subscription.expires_in_years', {
      count: years,
      defaultValue_one: 'In more than one year',
      defaultValue_other: 'In more than {{count}} years',
    })} `;
  }
  return `${t('core.subscription.expires_in_days', {
    count: daysLeft,
    defaultValue_one: 'In one day',
    defaultValue_other: 'In {{count}} days',
  })} `;
}

export const SubscriptionExpiry = () => {
  const titleId = useId();
  const { t } = useTranslation();

  const { data: licenseData } = useLicenseV1Info();

  const endDate = licenseData?.endDate;

  const expirationDateLabel = endDate ? format(endDate, DATE_FORMAT) : '';
  const daysLeft = endDate ? Math.max(0, differenceInCalendarDays(endDate, new Date())) : 0;
  const daysLeftLabel = getDaysLeftLabel(t, daysLeft);
  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <ds-text size="small" as="span" color="gray0" id={titleId}>
        {t('core.subscription.expiration', 'Expires on')}
      </ds-text>
      <ds-text weight="bold" color="gray0" style={{ fontSize: '1.5rem' }}>
        {expirationDateLabel}
      </ds-text>
      <ds-text style={{ paddingTop: '1rem' }}>{daysLeftLabel}</ds-text>
    </section>
  );
};
