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

  return (
    <div
      role={label ? 'group' : undefined}
      aria-labelledby={label ? labelId : undefined}
      className={styles.outerWrapper}
    >
      {label && (
        <span role="term" id={labelId} className={styles.label}>
          {label}
        </span>
      )}
      <div className={styles.fieldWrapper}>
        <span role={label ? 'definition' : undefined} className={styles.value} style={valueStyle}>
          {value}
        </span>
        {CustomIcon && (
          <span className={styles.iconWrapper}>
            <CustomIcon />
          </span>
        )}
      </div>
    </div>
  );
};
