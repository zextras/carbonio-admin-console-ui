/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { theme } from '@zextras/ui-components';
import { type LicenseV1SeatItem } from '@zextras/ui-shared';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';

import { type EditionDisplayConfig } from '../sections/active-edition-section';
import styles from './edition-card.module.css';

type EditionCardProps = {
  editions: Array<LicenseV1SeatItem>;
  config: EditionDisplayConfig;
};

export const EditionCardActive = ({ editions, config }: EditionCardProps) => {
  const titleId = useId();
  const edition = editions.find((e) => e.name === config.name)!;
  const { t } = useTranslation();
  const activeLabel = t('label.active', 'Active').toUpperCase();
  const editionLabel = t(config.labelKey, config.labelDefault);

  return (
    <section key={config.name} className={styles.editionCard} aria-labelledby={titleId}>
      <div className={styles.editionCardHeader}>
        <ds-icon icon={config.icon} size="1.5rem" />
        <ds-text weight="bold" size="medium" id={titleId}>
          {editionLabel}
        </ds-text>
        <span style={{ width: '0.5rem' }} />
        <ds-badge color={theme.color.successBanner}>
          <ds-text size="small">{activeLabel}</ds-text>
        </ds-badge>
      </div>
      <div className={styles.statsRow}>
        <div className={styles.statItem}>
          <ds-text size="small">{t('label.total_seat', 'Total seat')}</ds-text>
          <ds-text weight="bold" color="gray0" style={{ fontSize: '1.25rem' }}>
            {edition.totalSeats}
          </ds-text>
        </div>
      </div>
    </section>
  );
};
