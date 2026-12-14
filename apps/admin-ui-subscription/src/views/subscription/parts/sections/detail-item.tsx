/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */
import { useId } from 'react';

import styles from './sections.module.css';

type DetailItemProps = {
  label: string;
  value: React.ReactNode;
  /** Shown next to the label, outside its accessible name (e.g. an info tooltip) */
  labelAddon?: React.ReactNode;
  /** Shown next to the value, outside the definition (e.g. copy or show buttons) */
  actions?: React.ReactNode;
  className?: string;
};

/** A labelled read-only value: a group named by its label, holding the label as term and the value as definition. */
export const DetailItem = ({ label, value, labelAddon, actions, className }: DetailItemProps) => {
  const labelId = useId();
  const labelElement = (
    <dt id={labelId} className={styles.detailTerm}>
      <ds-text size="small" className={styles.detailLabel}>
        {label}
      </ds-text>
    </dt>
  );

  return (
    <fieldset
      aria-labelledby={labelId}
      className={className ? `${styles.detailItem} ${className}` : styles.detailItem}
    >
      <dl className={styles.detailList}>
        {labelAddon ? (
          <div className={styles.labelWithIcon}>
            {labelElement}
            {labelAddon}
          </div>
        ) : (
          labelElement
        )}
        <div className={styles.detailValueRow}>
          <dd className={styles.detailDefinition}>
            <ds-text className={styles.detailValue}>{value}</ds-text>
          </dd>
          {actions}
        </div>
      </dl>
    </fieldset>
  );
};
