/*
 * SPDX-FileCopyrightText: 2021 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import React, { useId } from 'react';

import { resolveThemeColor } from '../../theme/theme-utils';
import { AnyColor } from '../../types/utils';
import styles from './labeled-value.module.css';

type LabeledValueProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  textColor?: AnyColor;
  label?: string;
  value?: string | number;
  CustomIcon?: React.ComponentType;
};

export const LabeledValue = ({
  textColor = 'text',
  label,
  value,
  CustomIcon,
}: LabeledValueProps) => {
  const labelId = useId();
  const valueStyle = {
    '--text-color': resolveThemeColor(textColor, 'regular'),
  } as React.CSSProperties;

  const iconElement = CustomIcon ? (
    <span className={styles.iconWrapper}>
      <CustomIcon />
    </span>
  ) : null;

  if (!label) {
    return (
      <div className={styles.outerWrapper}>
        <div className={styles.fieldWrapper}>
          <span className={styles.value} style={valueStyle}>
            {value}
          </span>
          {iconElement}
        </div>
      </div>
    );
  }

  return (
    <fieldset aria-labelledby={labelId} className={styles.outerWrapper}>
      <dl className={styles.list}>
        <dt id={labelId} className={styles.label}>
          {label}
        </dt>
        <div className={styles.fieldWrapper}>
          <dd className={styles.value} style={valueStyle}>
            {value}
          </dd>
          {iconElement}
        </div>
      </dl>
    </fieldset>
  );
};
