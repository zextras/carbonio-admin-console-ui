/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { theme } from '@zextras/ui-components';
import { useId } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { type EditionDisplayConfig } from '../sections/active-edition-section';
import styles from './edition-card.module.css';

type EditionCardProps = {
  config: EditionDisplayConfig;
};

export const EditionCardInactive = ({ config }: EditionCardProps) => {
  const titleId = useId();
  const { t } = useTranslation();
  const activeLabel = t('label.inactive', 'not active').toUpperCase();
  const editionLabel = t(config.labelKey, config.labelDefault);

  const description = (
    <Trans
      i18nKey="core.subscription.inactive_edition_description"
      defaults="Upgrade your subscription to unlock the <bold>{{editionLabel}}</bold> edition and expand your collaboration capabilities."
      values={{ editionLabel }}
      components={{ bold: <strong /> }}
      t={t}
    />
  );

  return (
    <section
      key={config.name}
      className={`${styles.editionCard} ${styles.editionCardInactive}`}
      aria-labelledby={titleId}
    >
      <div className={styles.editionCardHeader}>
        <ds-icon icon={config.icon} size="1.5rem" />
        <ds-text weight="bold" size="large" id={titleId}>
          {editionLabel}
        </ds-text>
        <span style={{ width: '0.5rem' }} />
        <ds-badge color={theme.color.gray0.disabled}>
          <ds-text size="small">{activeLabel}</ds-text>
        </ds-badge>
      </div>
      <div className={styles.statsRow}>
        <ds-text size="extrasmall" color="gray0" overflow="break-word">
          {description}
        </ds-text>
      </div>
    </section>
  );
};
