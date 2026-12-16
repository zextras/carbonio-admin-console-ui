/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { CopyToClipboardButton, Tooltip } from '@zextras/ui-components';
import { useLicenseV1Info } from '@zextras/ui-shared';
import { format } from 'date-fns';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { DATE_FORMAT } from '../../constants';
import { DetailItem } from './detail-item';
import styles from './sections.module.css';

export const DetailsSection = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const contentId = useId();
  const { data: license } = useLicenseV1Info();

  if (!license) return null;

  const subscriptionType =
    license.licenseType.charAt(0).toUpperCase() + license.licenseType.slice(1).toLowerCase();

  return (
    <div className={`${styles.sectionWrapper} ${styles.detailsSection}`}>
      <button
        type="button"
        className={styles.detailsToggle}
        aria-expanded={open}
        aria-controls={open ? contentId : undefined}
        onClick={(): void => setOpen((prev) => !prev)}
      >
        <ds-icon icon={open ? 'ChevronUp' : 'ChevronDown'} size="1rem" />
        <ds-text weight="bold" color="gray0">
          {t('label.details', 'Details')}
        </ds-text>
      </button>
      {open && (
        <div id={contentId} className={styles.detailsGrid}>
          <DetailItem
            label={t('core.subscription.company_name', 'Company Name')}
            value={license.companyName ?? ''}
          />
          <DetailItem label={t('core.subscription.partner', 'Partner')} value={license.partner ?? ''} />
          <DetailItem
            label={t('core.subscription.orderId', 'Order ID')}
            value={license.orderId ?? ''}
            actions={license.orderId && <CopyToClipboardButton value={license.orderId} />}
          />
          <DetailItem
            label={t('core.subscription.version', 'Module version')}
            value={license.carbonioVersion ?? ''}
          />
          <DetailItem
            label={t('core.subscription.subscriptionType', 'Subscription type')}
            value={subscriptionType}
          />
          <DetailItem
            label={t('core.subscription.totalActiveAccounts', 'Total active accounts')}
            labelAddon={
              <Tooltip
                placement="top"
                label={t(
                  'core.subscription.totalActiveAccountsTooltip',
                  'System accounts, distribution lists, external or guest, closed or inactive accounts are excluded from this count.',
                )}
              >
                <ds-icon icon="InfoOutline" size="medium" color="gray0" />
              </Tooltip>
            }
            value={`${license.totalActiveAccountsNumber ?? 0}`}
          />
          {license.licenseType === 'perpetual' && license.maintenanceEndDate && (
            <DetailItem
              label={t('core.subscription.maintenance_end_date', 'Maintenance expiration date')}
              value={format(license.maintenanceEndDate, DATE_FORMAT)}
            />
          )}
        </div>
      )}
    </div>
  );
};
