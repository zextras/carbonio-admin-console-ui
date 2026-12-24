/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import rowStyles from './selection-row.module.css';

export function hasContent(node: React.ReactNode): boolean {
  return node !== undefined && node !== null && node !== '' && node !== false;
}

type SelectionRowTextProps = {
  readonly inputId: string;
  readonly descriptionId: string;
  readonly label?: React.ReactNode;
  readonly description?: React.ReactNode;
};

/** Title (a <label> for the input) and optional description of a checkbox or radio row. */
export const SelectionRowText = ({
  inputId,
  descriptionId,
  label,
  description,
}: SelectionRowTextProps) => (
  <span className={rowStyles.text}>
    {hasContent(label) && (
      <label htmlFor={inputId} className={rowStyles.label}>
        {label}
      </label>
    )}
    {hasContent(description) && (
      <span id={descriptionId} className={rowStyles.description}>
        {description}
      </span>
    )}
  </span>
);
