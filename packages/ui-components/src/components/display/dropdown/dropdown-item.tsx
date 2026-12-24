/*
 * SPDX-FileCopyrightText: 2026 Zextras <https://www.zextras.com>
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import clsx from 'clsx';
import React, { useId } from 'react';

import { AnyColor } from '../../../types/utils';
import styles from './dropdown.module.css';
import { DropdownItemContent, type DropdownItemContentProps } from './dropdown-item-content';
import { getItemStyleVars, type ItemClickHandler, type SelectionIndicator } from './dropdown-logic';

type DropdownItemButtonProps = Omit<
  DropdownItemContentProps,
  'labelId' | 'descriptionId' | 'checked'
> &
  React.ComponentPropsWithRef<'button'> & {
    onClick?: ItemClickHandler;
    selectedBackgroundColor?: AnyColor;
    selectionIndicator?: SelectionIndicator;
  };

export const DropdownItemButton = ({
  icon,
  label,
  description,
  onClick,
  selected,
  disabled = false,
  selectedBackgroundColor,
  selectionIndicator = 'highlight',
  itemTextSize,
  tooltipLabel,
  ...rest
}: Readonly<DropdownItemButtonProps>) => {
  const id = useId();
  const highlighted = selected && selectionIndicator === 'highlight';
  const checked = selected && selectionIndicator === 'checkmark';
  // With a description the name must stay the label alone; the description is announced apart.
  const textAria = description
    ? { 'aria-labelledby': `${id}-label`, 'aria-describedby': `${id}-description` }
    : {};
  return (
    <button
      type="button"
      className={clsx(
        styles.containerEl,
        styles.itemButton,
        disabled && styles.disabled,
        highlighted && 'zapp-selected',
      )}
      style={getItemStyleVars(highlighted, selectedBackgroundColor)}
      onClick={disabled ? undefined : onClick}
      {...textAria}
      {...rest}
    >
      <DropdownItemContent
        icon={icon}
        label={label}
        description={description}
        labelId={`${id}-label`}
        descriptionId={`${id}-description`}
        selected={highlighted}
        checked={checked}
        disabled={disabled}
        itemTextSize={itemTextSize}
        tooltipLabel={tooltipLabel}
      />
    </button>
  );
};
