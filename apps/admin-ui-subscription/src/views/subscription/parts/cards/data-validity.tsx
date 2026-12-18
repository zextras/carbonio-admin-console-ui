/*
 * SPDX-FileCopyrightText: 2022 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { useLicenseV1Info } from '@zextras/ui-shared';
import { format } from 'date-fns';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { DATE_FORMAT } from '../../constants';
import styles from './card.module.css';

export const DataValidity = () => {
  const titleId = useId();
  const { t } = useTranslation();

  const title = t('core.subscription.data_validity', 'Data valid until');
  const { data: license } = useLicenseV1Info();

  const lastValidationDate =
    license && (license.licenseType === 'metered' || license.licenseType === 'isp')
      ? license.nextValidationDeadline
      : undefined;

  const dataValidityLabel = lastValidationDate ? format(lastValidationDate, DATE_FORMAT) : '';
  return (
    <section className={styles.card} aria-labelledby={titleId}>
      <ds-text size="small" as="span" color="gray0" id={titleId}>
        {title}
      </ds-text>
      <ds-text weight="bold" color="gray0" style={{ fontSize: '1.5rem' }}>
        {dataValidityLabel}
      </ds-text>
    </section>
  );
};
